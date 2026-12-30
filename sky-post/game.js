import { startAudio, setMuted, cue } from '../shared/audio.js';
import { createFilm } from '../shared/film.js';
import { checkForUpdate } from '../shared/offline.js';
import { reader } from '../shared/reader.js';
import { $, icon } from '../shared/stage.js';
import { opening, replies } from './story.js';
import { fresh, key, load, room, route, settings as preferences } from './mission.js';
import { draft, notation, report } from './maths.js';
import { graph, mount, trial } from './bench.js';
import { button, header, display, places } from './scenes.js';
import * as sheets from './sheets.js';

const {startFilm,filmAction}=createFilm(opening,'The Sky Post','To the tower',8500);
const sheet=$('#sheet');
let state=load(), selected='', held=null, plan=null, practice=false;
const add=(list,id)=>{if (!list.includes(id)) list.push(id);};

function save() {
  try {
    localStorage.setItem(key,JSON.stringify(state));
    $('#warning').hidden=true;
  } catch { $('#warning').hidden=false; }
}

function clear() {
  selected='';
  held=plan=null;
  practice=false;
}

function render(notice='') {
  const g=route(state);
  header(g,state,!!plan,practice);
  $('[data-do=kit]').classList.toggle('chosen',!!held);
  if (plan) mount(g.here,plan,save);
  else display(g,state,selected,held,notice);
  const view=$('#adventure');
  view.scrollTop=0;
  if (!plan && innerWidth<660) {
    const gap=$('#panel .primary').getBoundingClientRect().bottom-view.getBoundingClientRect().bottom;
    if (gap>0) view.scrollTop=gap+8;
  }
  save();
}

function travel(id) {
  if (!room(id) || !route(state).open(room(id))) return;
  if (id!==state.here) cue('travel');
  const item=held?.use===id ? held : null;
  clear();
  state.here=id;
  held=item;
  render();
}

function work(repeat=false) {
  const r=room(state.here);
  clear();
  practice=repeat;
  plan=repeat ? draft(r) : (state.drafts[r.id]??=draft(r));
  render();
}

function fit() {
  const {needed,inventory}=route(state);
  if (!inventory.includes(needed)) return;
  add(state.used,needed.id);
  cue('tool');
  clear();
  render();
}

function inspect(id) {
  const g=route(state), r=g.here;
  if (id==='letter') return sheets.finale(state.reply);
  if (held) {
    if (id==='station' && held===g.needed) return fit();
    cue('retry');
    return render('That doesn’t fit here. Try the big button or put the tool away.');
  }
  cue('inspect');
  if (id==='station') {
    if (g.done(r)) return work(true);
    if (!g.needed) return work();
    if (g.inventory.includes(g.needed)) return fit();
    clear();
    return render('We need the '+g.needed.name.toLowerCase()+' first.');
  }
  selected=id;
  if (id==='clue') add(state.seen,r.id);
  render();
}

function follow() {
  const g=route(state), n=g.next(selected,held);
  switch(n.action) {
    case 'case':return inspect('case');
    case 'take':{
      const item=g.here.gear;
      add(state.found,item.id);
      cue('tool');
      clear();
      return render(item.name+' added to your kit.');
    }
    case 'fit':return fit();
    case 'travel':return travel(n.id);
    case 'work':return work();
    case 'end':return sheets.finale(state.reply);
  }
}

function submit() {
  if (!plan) return;
  const r=room(state.here), error=report(r,plan.marks);
  if (error) {
    cue('retry');
    $('#feedback').textContent=error;
    $('#feedback').scrollIntoView({block:'nearest'});
    reader.feedback(error);
    return;
  }
  cue('restored');
  const repeat=practice, marks=plan.marks;
  if (!repeat) {
    add(state.done,r.id);
    delete state.drafts[r.id];
  }
  clear();
  render();
  if (repeat) {
    const answer=notation(marks);
    sheets.modal('Range confirmed','<div class="formula">'+answer+'</div>'+graph(r,marks)+'<p>'+r.steps.at(-1)[1]+'</p>'+
      button('close','Back to site','wide primary'),answer,r.steps.at(-1)[1]);
  } else if (route(state).complete) sheets.finale(state.reply);
}

function hint() {
  const g=route(state);
  if (!plan) return sheets.hint(g.next(selected,held).guide,false,false);
  const text=g.here.steps[plan.hint][1], more=plan.hint<g.here.steps.length-1;
  if (more) { plan.hint++; save(); }
  sheets.hint(text,true,more);
}

function film() {
  sheet.close();
  clear();
  startFilm(state.motion,()=>{state.intro=true;render();});
}
function start() {
  setMuted(state.muted);
  sheets.soundControls(state,save);
  if (!state.intro) return film();
  $('main').hidden=false;
  render();
}
function reset() {
  const next=fresh();
  for (const k of preferences) next[k]=state[k];
  state=next;
  save();
  start();
}

document.addEventListener('click',async event=>{
  if (event.target.closest('a')) return;
  const el=event.target.closest('button[data-do]');
  const {do:action,id}=el?.dataset??{};
  if (action==='sound') {
    state.muted=!state.muted;
    setMuted(state.muted);
    sheets.soundControls(state,save);
    save();
    if (!state.muted) { startAudio(); cue('restored'); }
    return;
  }
  startAudio();
  if (!el || el.disabled) return;
  if (!$('#opening').hidden) { cue('inspect'); return filmAction(action); }
  const g=route(state);
  switch(action) {
    case 'spot':sheet.close();return inspect(id);
    case 'next':return follow();
    case 'travel':sheet.close();return travel(id);
    case 'away':clear();return render();
    case 'again':return work(true);
    case 'submit':return submit();
    case 'trial':return trial(g.here,plan,sheets.modal);
    case 'objects':
      if (plan) { clear();return render(); }
      return sheets.modal(g.here.title,places(g,state).map(([id,name,,,type])=>button('spot',icon(type)+name,'wide object',id)).join(''));
    case 'map':return sheets.map(g);
    case 'kit':return sheets.kit(g);
    case 'hold':
      sheet.close();clear();
      held=g.inventory.find(t=>t.id===id);
      return render();
    case 'notes':return sheets.notebook(g,state,plan?g.here.task:g.next(selected,held).guide);
    case 'end':return sheets.finale(state.reply);
    case 'reply':
      if (g.complete && replies[id]) {
        state.reply=Number(id);save();render();sheets.finale(state.reply,true);
      }
      return;
    case 'review':return sheets.review();
    case 'hint':return hint();
    case 'steps':return sheets.steps(g.here,0);
    case 'later':case 'earlier':return sheets.steps(g.here,Number(id));
    case 'settings':return sheets.settings(state,save);
    case 'test-sound':{
      const status=$('#soundStatus');
      status.textContent='Listen for a chime.';
      const played=await cue('restored');
      if (!played && !state.muted && !document.hidden) status.textContent='Tap Test sound to try again.';
      return;
    }
    case 'update':return checkForUpdate(el);
    case 'motion':case 'labels':state[action]=!state[action];render();return sheets.settings(state,save);
    case 'replay':return film();
    case 'restart':return sheets.resetPrompt();
    case 'reset':sheet.close();return reset();
    case 'close':return sheet.close();
  }
});

document.addEventListener('keydown',event=>{
  if (sheet.open || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (!event.target.closest('a,[data-do=sound]')) startAudio();
  if (!$('#opening').hidden) {
    const action={Escape:'skip',ArrowLeft:'prev',ArrowRight:'advance'}[event.key];
    if (action) { event.preventDefault();filmAction(action); }
    return;
  }
  if (event.key==='Escape') { clear();return render(); }
  if (plan && ['ArrowLeft','ArrowRight'].includes(event.key)) {
    const row=event.target.closest('.adjust') || $('.adjust');
    event.preventDefault();
    row.querySelector('[data-move="'+(event.key==='ArrowRight'?1:-1)+'"]').click();
    return;
  }
  const action={m:'map',h:'hint',i:'kit',n:'notes'}[event.key];
  if (action) $('[data-do='+action+']').click();
});
start();
