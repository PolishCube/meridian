import { title, shots, ending } from './story.js';
import { key, rooms, room, fresh, load, route, settings } from './mission.js';
import { lesson } from './circles.js';
import { mount, calculator, lab } from './bench.js';
import { $, art, still, icon, showRoom } from '../shared/stage.js';
import { createFilm } from '../shared/film.js';
import { startAudio, cue, setMuted } from '../shared/audio.js';
import { reader } from '../shared/reader.js';
import { checkForUpdate } from '../shared/offline.js';

const {startFilm,filmAction}=createFilm(shots,title,'To the ridge',9400);
const sheet=$('#sheet');
const button=(action,label,cls='wide',id='')=>
  `<button data-do="${action}" class="${cls}" data-id="${id}">${label}</button>`;
const primary=(action,label)=>button(action,label,'wide primary');
const add=(list,value)=>{ if (!list.includes(value)) list.push(value); };
const stage=r=>r.after && state.done.includes(r.id) ? r.after : r.id;
const roles={Nia:'Aster School',Pip:'Maintenance drone',Lumen:'Scout'};
let state=load(), held, selected, draft, practice, notice;
const game=()=>route(state,selected,held);

function save() {
  try {
    localStorage.setItem(key,JSON.stringify(state));
    $('#warning').hidden=true;
  } catch { $('#warning').hidden=false; }
}
function clear() {
  selected=held=draft=practice=notice=null;
}
function start() {
  clear();
  setMuted(state.muted);
  soundControls();
  if (!state.intro) return opening();
  $('main').hidden=false;
  render();
}
function opening() {
  sheet.close();
  startFilm(state.motion,()=>{state.intro=true;render();});
}

function objects(g) {
  const r=g.here, yard=stage(r)==='yard';
  const spots=[
    ['station',yard?'Tricycle':r.device,yard?[461,263,170,145]:r.station,g.done(r),'search'],
    ['clue',yard?'Swings':r.clue[0],yard?[109,231,160,157]:r.clueAt,state.seen.includes(r.id),'search'],
    ['lumen','Lumen',[['ridge','tram','arch','loft','launch'].includes(r.id)?106:681,75,137,107],false,'talk']
  ];
  if (r.gear) spots.push(['case','Case',r.gear.at,state.found.includes(r.gear.id),'kit']);
  return spots;
}
function marker([id,name,[x,y,w,h],checked,symbol],next) {
  const cls=['mark',next.spot===id?'gold':'',selected===id?'active':'',checked?'done':''].join(' ');
  return `<button data-do="spot" data-id="${id}" class="${cls}" aria-label="${name}"
    style="left:${x/8}%;top:${y/4.4}%;width:${w/8}%;height:${h/4.4}%">
    <span>${icon(checked?'check':symbol)}<small>${name}</small></span></button>`;
}
function radio(speaker,line) {
  $('#radio').innerHTML=art(speaker.toLowerCase())+`<div><b>${speaker}</b><small>${roles[speaker]}</small><p>${line}</p></div>`;
}
function solution(r) {
  const l=lesson(r,1);
  return (l.exact?l.exact+' ≈ ':'')+l.value+' '+l.unit;
}

function explore(g) {
  const {here:r,next}=g, done=g.done(r), yard=stage(r)==='yard';
  showRoom({...r,id:stage(r)},done?'done':'start',objects(g).map(o=>marker(o,next)).join(''));
  let speaker=r.speaker, line=done?r.result:r.line;
  let category=done?'Complete':'Goal', heading=done?r.title+' restored':r.goal, detail=next.guide;
  if (!done && state.drafts[r.id]?.phase===1) detail=lesson(r,1).task;
  if (yard) { category='Mission complete'; heading='Ten minutes of sun'; }
  if (notice) {speaker='Pip';line=notice;}
  if (selected==='lumen') {
    speaker='Lumen';
    line=done?'Two flashes. I’ve marked this site on the map.':'Follow the gold marker. I’ll keep an eye on the wind.';
    category='Scout report';heading='Lumen';
  } else if (selected==='clue') {
    category='Discovery';
    [heading,detail]=yard?['Swings','A row of chalk marks on the ground shows how far the shadows reached. Kit drew one more mark for tomorrow.']:r.clue;
  } else if (selected==='case') {
    category=state.found.includes(r.gear.id)?'Collected':'Found item';
    heading=r.gear.name;
    detail=state.found.includes(r.gear.id)?next.guide:r.gear.detail;
  } else if (held) {
    category='In hand';heading=held.name;detail=next.guide;
  }
  radio(speaker,line);
  const verified=done && !selected && !held;
  $('#panel').innerHTML=`<div class="leadHead"><div><small>${category}</small><h2>${heading}</h2></div>
    ${selected||held?'<button data-do="away" aria-label="Back to site">'+icon('close')+'</button>':''}</div>
    ${verified?`<div class="verified">${icon('check')}${solution(r)}</div>`:''}
    <p>${detail}</p>${primary('next',next.label+icon('arrow'))}
    ${held && next.action!=='away'?button('away','Put away','wide secondary'):''}
    ${verified?button('again','Practise this puzzle','wide secondary'):''}
    ${!done&&!held&&!selected?`<div class="clues"><small>Clues · ${Number(state.seen.includes(r.id))}/1</small>
      ${button('spot',icon(state.seen.includes(r.id)?'check':'search')+r.clue[0],'','clue')}</div>`:''}`;
  if (selected==='clue'||selected==='case'||held) reader.room(notice,detail);
  else reader.room(verified?'Correct. '+solution(r)+'.':'',{speaker,text:line},detail);
}

function render() {
  const g=game(),r=g.here;
  document.body.classList.toggle('still',!state.motion);
  $('#progress').innerHTML=`<div>Sites <b>${state.done.length} / ${rooms.length}</b></div>
    <div class="segments">${rooms.map(site=>`<span class="${g.done(site)?'online':site===r?'current':''}"></span>`).join('')}</div>`;
  $('#deck').textContent=practice?'PRACTICE':'SITE '+String(rooms.indexOf(r)+1).padStart(2,'0');
  $('#room').textContent=r.title;
  $('#count').textContent=g.inventory.length;
  $('[data-do=kit]').classList.toggle('chosen',!!held);
  $('[data-do=objects]').innerHTML=draft?icon('back')+' Site':icon('search')+' Look';
  $('#radio').hidden=!!draft;
  $('#scene').onclick=null;
  $('#scene').classList.toggle('minimal',!state.labels);
  const viewport=$('#adventure');
  viewport.classList.toggle('working',!!draft);
  if (draft) mount(r,draft,save,solve,()=>cue('retry'));
  else explore(g);
  viewport.scrollTop=0;
  save();
}
function travel(id) {
  const g=game(), dest=room(id);
  if (!dest||!g.open(dest)) return;
  if (dest!==g.here) cue('travel');
  const tool=held;
  clear();
  if (tool?.use===id) held=tool;
  state.here=id;
  render();
}
function work(review=false) {
  const g=game();
  if (!g.fitted || (review&&!g.done(g.here))) return;
  clear();
  practice=review;
  const blank={answer:'',phase:0};
  draft=review?blank:(state.drafts[state.here]??=blank);
  render();
}
function fit() {
  const g=game();
  if (g.fitted||!g.inventory.includes(g.needed)) return;
  add(state.used,g.needed.id);
  clear();
  notice=g.here.id==='ridge'?'The bolt is loose. Let’s measure the new spoke.':'The reel is in. First measure the curve, then include the rail.';
  cue('tool');
  render();
}
function inspect(id) {
  const g=game(), r=g.here;
  if (!objects(g).some(([spot])=>spot===id)) return;
  if (held) {
    if (id==='station'&&held===g.needed) return fit();
    notice='Try the gold button to take this tool where it belongs.';
    cue('retry');
    return render();
  }
  cue('inspect');
  selected=id;notice=null;
  if (id==='station') {
    if (stage(r)==='yard') {selected=null;return finale();}
    if (g.fitted) return work(g.done(r));
    if (g.inventory.includes(g.needed)) return fit();
    selected=null;
  }
  if (id==='clue') add(state.seen,r.id);
  render();
}
function follow() {
  const {here:r,next}=game();
  switch(next.action) {
    case 'away':clear();return render();
    case 'case':return inspect('case');
    case 'take':
      add(state.found,r.gear.id);
      clear();cue('tool');
      notice=r.gear.name+' added to your kit.';
      return render();
    case 'fit':return fit();
    case 'travel':return travel(next.id);
    case 'work':return work();
    case 'end':return finale();
  }
}
function solve(firstArc) {
  cue('restored');
  if (firstArc) {
    draft.phase=1;draft.answer='';
    return render();
  }
  const r=room(state.here), review=practice;
  if (!review) {
    add(state.done,r.id);
    delete state.drafts[r.id];
  }
  clear();render();
  if (review) return steps(2);
  if (game().complete) finale();
}

function modal(heading,html,...lines) {
  $('#sheetTitle').textContent=heading;
  $('#content').innerHTML=html;
  if (!sheet.open) sheet.showModal();
  $('#content').scrollTop=0;
  $('#sheetTitle').focus({preventScroll:true});
  reader.dialog(...lines);
}
function map() {
  const g=game();
  modal('Ridge map',`<div class="controls"><p>Choose an open site.</p>${button('restart','Reset progress','danger')}</div>
    <div class="map">${rooms.map(r=>{
      const status=g.done(r)?'Complete':g.open(r)?r.goal:'Needs '+r.needs.filter(id=>!state.done.includes(id)).map(id=>room(id).title).join(' + ');
      return `<button data-do="travel" data-id="${r.id}" class="${r===g.here?'here':''}" ${g.open(r)?'':'disabled'}>
        ${still(stage(r))}<div><small>${r===g.here?'You are here':g.done(r)?'Solved':g.open(r)?'Open':'Locked'}</small>
        <strong>${r.title}</strong><span>${status}</span></div></button>`;
    }).join('')}</div>`);
}
function kit() {
  const {inventory}=game();
  modal('Your kit',inventory.length?'<p>Choose a tool, then tap the object that needs it.</p>'+
    inventory.map(i=>button('hold',art(i.id)+`<div><strong>${i.name}</strong><p>${i.detail}</p></div>`,'wide item',i.id)).join(''):
    '<div class="tip">'+art('case')+'<p>Look for orange cases. Your tools stay here until you use them.</p></div>');
}
function notes() {
  const g=game(), entries=[];
  for (const r of rooms) {
    if (state.seen.includes(r.id)) entries.push(`<article><strong>${r.title} · ${r.clue[0]}</strong><p>${r.clue[1]}</p></article>`);
    if (g.done(r)) {
      const l=lesson(r,1);
      entries.push(`<article><small>${r.title}</small><p>${r.result}</p><p class="math">${l.label} · ${solution(r)}</p>
        <p>${l.steps[2][1]}</p></article>`);
    }
  }
  const plan=draft||state.drafts[g.here.id];
  const prompt=plan?lesson(g.here,plan.phase).task:g.next.guide;
  modal('Notebook',`<small>Next step</small><p>${prompt}</p>
    <article><strong>Circle guide</strong><p>Diameter d = 2 × radius<br>Circumference C = π × d<br>Area A = π × r²<br>For decimals, use π ≈ 3.14.</p></article>
    ${button('lab','Explore doubling the radius')}${button('replay','Replay opening')}${entries.reverse().join('')}`,prompt);
}
function hint() {
  const g=game();
  const text=draft?lesson(g.here,draft.phase).steps[0][1]:$('#panel p').textContent;
  modal('Ask Pip','<div class="tip">'+art('pip')+'<p>'+text+'</p></div>'+
    (draft?button('steps','Show me the steps'):'')+primary('close',draft?'Back to work':'Back to site'),{speaker:'Pip',text});
}
function steps(i) {
  const r=room(state.here), l=lesson(r,draft?.phase??1);
  const [math,text]=l.steps[i];
  modal('Pip’s sketchbook',`<small>${r.title} · Step ${i+1} of 3</small>
    <p>${l.task}</p><div class="formula">${math}</div><p>${text}</p>
    <div class="controls">${i?button('earlier','Back','',i-1):''}
    ${i===2?button('close',draft?'Try it':'Back to site','primary'):button('later','Next step'+icon('arrow'),'primary',i+1)}</div>`,
    {speaker:'Pip',text},math);
}
function finale() {
  modal('Ten minutes of sun',`<div class="ending">${still('yard')}<small>Nia · Aster School</small><p>${ending}</p>
    ${primary('lab','What if the light were twice as wide?')}${button('close','Explore the ridge')}</div>`,
    {speaker:'Nia',text:ending});
}

function soundControls() {
  reader.settings(state,save);
  const label=state.muted?'Unmute sound':'Mute sound';
  const symbol=icon(state.muted?'mute':'volume');
  const control=$('#opening [data-do=sound]');
  control.setAttribute('aria-label',label);
  control.innerHTML=symbol+'<span>'+label+'</span>';
  if ($('#content [data-do=sound]')) {
    $('#content [data-do=sound]').innerHTML=symbol+label;
    $('#soundStatus').textContent='';
    $('[data-do=test-sound]').disabled=state.muted;
  }
}
async function testSound() {
  const out=$('#soundStatus');
  out.textContent='Listen for the repair chime.';
  if (!await cue('restored') && !state.muted) out.textContent='Check the volume and try again.';
}
function preferences() {
  modal('Game settings',button('replay',icon('play')+' Replay opening')+button('restart','Reset progress','wide danger')+
    `<div class="soundControls">${button('sound','','')}${button('test-sound','Test sound','')}</div>
    <p id="soundStatus" role="status"></p>`+
    button('motion',state.motion?'Pause motion':'Turn on motion')+
    button('labels',state.labels?'Hide object names':'Show object names')+
    button('update','Refresh game files')+
    '<article><strong>Offline reading</strong><p>Install an English voice on your device to hear The Sun Kite offline. Play online once to save the story on this device.</p></article>');
  soundControls();
}
document.addEventListener('click',e=>{
  if (e.target.closest('a')) return;
  const el=e.target.closest('button[data-do]');
  if (el?.dataset.do==='sound') {
    state.muted=!state.muted;
    setMuted(state.muted);soundControls();save();
    if (!state.muted) {startAudio();cue('restored');}
    return;
  }
  startAudio();
  if (!el||el.disabled) return;
  const {do:action,id}=el.dataset;
  if (!$('#opening').hidden) return filmAction(action);
  switch (action) {
    case 'spot':sheet.close();return inspect(id);
    case 'next':return follow();
    case 'travel':sheet.close();return travel(id);
    case 'again':return work(true);
    case 'away':clear();return render();
    case 'objects':
      if (draft) {clear();return render();}
      return modal(game().here.title,objects(game()).map(([key,label,,,symbol])=>
        button('spot',icon(symbol)+label,'wide object',key)).join(''));
    case 'map':return map();
    case 'notes':return notes();
    case 'kit':return kit();
    case 'hold':sheet.close();clear();held=game().inventory.find(i=>i.id===id);return render();
    case 'hint':return hint();
    case 'steps':return steps(0);
    case 'later':case 'earlier':return steps(Number(id));
    case 'calc':return calculator(modal,()=>sheet.close());
    case 'lab':return lab(modal);
    case 'settings':return preferences();
    case 'test-sound':return testSound();
    case 'update':return checkForUpdate(el);
    case 'motion':case 'labels':
      state[action]=!state[action];render();return preferences();
    case 'replay':return opening();
    case 'restart':
      modal('Reset progress?',`<p>This erases your progress in <strong>${title}</strong> on this device. You can’t undo this. Your settings and other stories stay the same.</p>`+
        primary('close','Keep my progress')+button('reset','Reset and restart','wide danger'));
      return $('#content [data-do=close]').focus({preventScroll:true});
    case 'reset':
      sheet.close();
      state={...fresh(),...Object.fromEntries(settings.map(k=>[k,state[k]]))};
      save();return start();
    case 'close':return sheet.close();
  }
});
document.addEventListener('keydown',e=>{
  if (sheet.open||e.repeat||e.ctrlKey||e.altKey||e.metaKey) return;
  if (!$('#opening').hidden) {
    const action={ArrowRight:'advance',ArrowLeft:'prev',Escape:'skip'}[e.key];
    if (action) {e.preventDefault();filmAction(action);}
    return;
  }
  if (e.key==='Escape') {clear();render();return;}
  if (e.target.closest('input')) return;
  const fn={m:map,n:notes,i:kit,h:hint}[e.key];
  if (fn) fn();
});
start();
