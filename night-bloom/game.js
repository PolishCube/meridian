import { reader } from '../shared/reader.js';
import { startAudio, setMuted, cue } from '../shared/audio.js';
import { $, icon, art, still, showRoom } from '../shared/stage.js';
import { createFilm } from '../shared/film.js';
import { checkForUpdate } from '../shared/offline.js';
import { title, shots, ending, names, rooms } from './story.js';
import { key, fresh, load, open, room, next, draft } from './mission.js';
import { problem, check } from './maths.js';
import { mount, stamp } from './bench.js';

const {startFilm,filmAction} = createFilm(shots,title,'Enter the dome',8500);
const sheet = $('#sheet');
const wrench = rooms[0].gear;
const current = () => room(state.here);
const solved = r => state.done.includes(r.id);
const picture = r => solved(r) ? r.after : r.id;
const button = (action,label,cls='wide',id='') => `<button data-do="${action}" data-id="${id}" class="${cls}">${label}</button>`;
const spoken = text => text.replace(/(\d+)\/(\d+)/g,'$1 out of $2');
let state = load();
let selected = '', working = false, practice = null;

function save() {
  try {
    localStorage.setItem(key,JSON.stringify(state));
    $('#warning').hidden = true;
  } catch { $('#warning').hidden = false; }
}

// Follow the lever when it locks and leave the moth its own touch target.
const moved = {
  pool: {clue:[97,305,148,165]},
  fans: {device:[364,209,245,221],clue:[98,161,174,238]},
  garden: {clue:[579,307,202,100]}
};
function places(r) {
  const shift = solved(r) && moved[r.id];
  const spots = [
    ['device',r.device,shift?.device || r.station,solved(r),'search'],
    ['clue',r.clue[0],shift?.clue || r.clueAt,state.seen.includes(r.id),'search'],
    ['lumen','Lumen',[r.scout,77,138,116],false,'talk']
  ];
  if (r.gear) spots.push(['case','Case',wrench.at,state.wrench!=='case','kit']);
  if (solved(r)) spots.push(['moth',state.moth || 'Moth',[r.moth[0],r.moth[1],115,121],false,'talk']);
  return spots;
}

function showSite(r) {
  const n = next(state,selected);
  const markers = places(r).map(([id,name,[x,y,w,h],done,type]) =>
    `<button class="mark ${n.spot===id?'gold':''} ${selected===id?'active':''} ${done?'done':''}"
      data-do="spot" data-id="${id}" aria-label="${name}"
      style="left:${x/8}%;top:${y/4.4}%;width:${w/8}%;height:${h/4.4}%">
      <span>${icon(done?'check':type)}<small>${name}</small></span></button>`
  ).join('');
  showRoom({...r,id:picture(r)},solved(r)?'done':'start',markers);

  const done = solved(r);
  let speaker = r.speaker, line = done ? r.result : r.line;
  const lesson = problem(r.id,state.drafts[r.id] || draft());
  let heading = done ? 'Site complete' : 'Next step', goal = done ? lesson.skill : r.goal;
  let detail = done ? lesson.proof : n.action==='work' ? lesson.question : n.guide;
  if (selected === 'lumen' || selected === 'clue') {
    const scan = selected === 'lumen';
    speaker = scan ? 'Lumen' : r.speaker;
    line = scan ? r.scan : r.clue[1];
    heading = scan ? 'Lumen’s scan' : 'Observation';
    goal = scan ? r.device : r.clue[0];
    detail = n.guide;
  } else if (selected === 'case' || (r.gear && !done && state.wrench!=='case') || selected === 'device') {
    speaker = 'Pip';
    if (selected === 'case') {
      line = state.wrench==='case' ? 'One wrench. Just the right size, and hardly any spiders.' : 'Our wrench is missing from its slot. Even the spiders have moved out.';
      goal = 'Equipment case';
    } else if (state.wrench==='case') line = 'This bolt is stuck. There might be a wrench in that case.';
    else if (state.wrench==='kit') line = 'The wrench is in your kit. Fit it to the bolt on the vent.';
    else line = 'The bolt turns freely. Now let’s test the selector before we let her through.';
  }
  $('#radio').innerHTML = art(speaker.toLowerCase())+`<div><b>${speaker}</b><small>Garden radio</small><p>${line}</p></div>`;
  $('#panel').innerHTML = `<div class="leadHead"><div><small>${heading}</small><h2>${goal}</h2></div>
    ${selected?'<button data-do="back" aria-label="Back to site">'+icon('close')+'</button>':''}</div>
    <p>${detail}</p>
    ${button('next',n.label+icon('arrow'),'wide primary')}
    ${done?button('again','Practise this skill','wide secondary'):''}
    ${!selected&&!done?`<div class="clues"><small>Clues · ${state.seen.includes(r.id)?1:0}/1</small>
      ${button('spot',icon(state.seen.includes(r.id)?'check':'search')+r.clue[0],'','clue')}</div>`:''}`;
  reader.room({speaker,text:line},spoken(detail));
}

function plan() {
  return practice || (state.drafts[state.here] ??= draft());
}

function render() {
  const r=current();
  document.body.classList.toggle('still',!state.motion);
  $('#progress').innerHTML = `<div>Sites <b>${state.done.length} / ${rooms.length}</b></div>
    <div class="segments">${rooms.map(site => `<span class="${solved(site)?'online':site===r?'current':''}"></span>`).join('')}</div>`;
  $('#deck').textContent = practice ? 'PRACTICE' : 'SITE 0'+(rooms.indexOf(r)+1);
  $('#room').textContent = r.title;
  $('#count').textContent = state.wrench==='kit' ? '1' : '0';
  $('#radio').hidden = working;
  $('#scene').classList.toggle('minimal',!state.labels);
  $('[data-do=objects]').innerHTML = working ? icon('back')+' Site' : icon('search')+' Look';
  const viewport = $('#adventure');
  viewport.classList.toggle('working',working);
  if (working) {
    const d = plan();
    const p = mount(r,d,!!practice,save,submit,reader.feedback);
    reader.room({text:spoken(p.question),speaker:'Pip'},r.id==='pool' && d.drops.length ? $('output').textContent : '');
  } else showSite(r);
  save();
  viewport.scrollTop = 0;
  if (!working && innerWidth < 660) {
    const gap = $('#panel .primary').getBoundingClientRect().bottom-viewport.getBoundingClientRect().bottom;
    if (gap>0) viewport.scrollTop = gap+8;
  }
}

function site(id=state.here) {
  const r = room(id);
  if (!r || !open(state,r)) return;
  if (id!==state.here) cue('travel');
  state.here=id;
  selected='';
  practice=null;
  working=false;
  render();
}

function inspect(id) {
  const r=current();
  if (!places(r).some(([name]) => name===id)) return;
  if (id==='moth') return visit();
  if (id==='device' && solved(r)) return practise();
  const n=next(state,selected);
  if (id==='device' && n.spot==='device') return follow();
  if (id==='clue' && !state.seen.includes(r.id)) state.seen.push(r.id);
  selected=id;
  cue('inspect');
  render();
}

function follow() {
  const n=next(state,selected);
  switch(n.action) {
    case 'case': return inspect('case');
    case 'take': state.wrench='kit'; cue('tool'); return site();
    case 'fit': state.wrench='fitted'; cue('tool'); return site();
    case 'work': selected=''; working=true; cue('inspect'); return render();
    case 'travel': return site(n.id);
    case 'end': return finale();
  }
}

function practise() {
  selected='';
  practice=draft();
  working=true;
  render();
}

function submit(p,d) {
  const r=current();
  const error=check(r.id,p,d);
  if (error) {
    cue('retry');
    const feedback=$('#feedback');
    feedback.className='error';
    feedback.textContent=error;
    feedback.scrollIntoView({block:'nearest'});
    reader.feedback(spoken(error));
    return;
  }
  cue('restored');
  if (practice) {
    site();
    return modal('That works!',`<p>${p.proof}</p>`+button('close','Back to the garden','wide primary'),spoken(p.proof));
  }
  state.done.push(r.id);
  site();
  if (state.done.length===rooms.length) finale();
}

function modal(title,html,...lines) {
  $('#sheetTitle').textContent=title;
  $('#content').innerHTML=html;
  if (!sheet.open) sheet.showModal();
  $('#content').scrollTop=0;
  $('#sheetTitle').focus({preventScroll:true});
  reader.dialog(...lines);
}

function map() {
  const cards=rooms.map(r=>{
    const available=open(state,r);
    const status=solved(r)?'Complete':available?'Open':'Locked';
    const info=available ? r.goal : 'Needs '+r.needs.filter(id=>!state.done.includes(id)).map(id=>room(id).title).join(' + ');
    return `<button data-do="travel" data-id="${r.id}" class="${r===current()?'here':''}" ${available?'':'disabled'}>
      ${still(picture(r))}<div><small>${r===current()?'You are here':status}</small><strong>${r.title}</strong><span>${info}</span></div></button>`;
  }).join('');
  modal('Garden map',`<div class="controls"><p>Check the bridges and the lamps in either order.</p>${button('restart','Reset progress','danger')}</div>
    <div class="map">${cards}</div>`);
}

function kit() {
  if (state.wrench==='kit') {
    return modal('Your kit',button('fit',art('wrench')+`<div><strong>Fit the wrench</strong><p>${wrench.detail}</p></div>`,'wide item'),wrench.detail);
  }
  const line=state.wrench==='case' ? 'Look in the orange case at Fern Gate for a tool.' : 'The wrench is fitted to the vent at Fern Gate.';
  modal('Your kit',`<div class="tip">${art('case')}<p>${line}</p></div>`,line);
}

function visit() {
  const line=current().moth[2];
  const invite=state.moth ? '' : 'What should we call her?';
  const options=state.moth ? button('close','Back to the garden','wide primary') :
    `<p>${invite}</p><div class="pick">${names.map(name=>button('name',name,'',name)).join('')}</div>`;
  modal(state.moth || 'A gold moth',`<div class="ending">${still('moth')}<small>Nia · ${current().title}</small>
    <p>${line}</p>${options}</div>`,{speaker:'Nia',text:line+' '+invite});
}

function packet() {
  const d=state.drafts.garden;
  return `<div class="packet">${stamp(d,problem('garden',d).options)}<div><strong>Moon lily</strong>
    ${state.moth?'<p>Pollinated by '+state.moth+'</p>':''}<p>Plant on your birthday.</p></div></div>`;
}

function notebook() {
  const task=working ? problem(state.here,plan(),!!practice).question : next(state,selected).guide;
  const entries=rooms.filter(r=>solved(r)||state.seen.includes(r.id)).reverse().map(r=>{
    const p=solved(r) && problem(r.id,state.drafts[r.id]);
    return `<article><small>${r.title}</small>
      ${p?`<h3>${p.skill}</h3><p>${p.proof}</p>`:''}
      ${state.seen.includes(r.id)?`<p><b>${r.clue[0]}</b> · ${r.clue[1]}</p>`:''}</article>`;
  }).join('');
  modal('Notebook',button('replay',icon('play')+' Replay opening')+
    `<article><small>Next step</small><p>${task}</p></article>`+
    (state.done.includes('garden')?packet():'')+entries,spoken(task));
}

function hint() {
  const d=working && plan();
  const p=d && problem(state.here,d,!!practice);
  const text=d ? p.hints[Math.min(1,d.hint)] : next(state,selected).guide;
  if (d) {d.hint=Math.min(2,d.hint+1);save();}
  modal('Ask Pip',`<div class="tip">${art('pip')}<p>${text}</p></div>`+
    (d?button('steps','Show me the steps'):'')+
    (d&&d.hint<2?button('hint','Next hint','wide primary'):button('close','Back to work','wide primary')),
    {speaker:'Pip',text:spoken(text)});
}

function step(i) {
  const p=problem(state.here,plan(),!!practice);
  const text=[...p.hints,p.proof][i];
  modal('Pip’s sketchbook',`<small>${p.skill} · Step ${i+1} of 3</small><p class="example">${text}</p>
    <div class="controls">${i?button('step','Back','',i-1):''}
    ${i===2?button('close','Try it','primary'):button('later','Next step'+icon('arrow'),'primary',i+1)}</div>`,
    {speaker:'Pip',text:spoken(text)});
}

function finale() {
  const line=state.moth ? ending.replace('Our moth',state.moth) : ending;
  modal('A birthday wish',`<div class="ending">${still('bloom')}<small>Nia · Moon Garden</small><p>${line}</p>
    ${packet()}${button('notes','Review the eight puzzles','wide primary')}${button('close','Explore the garden')}</div>`,
    {speaker:'Nia',text:line});
}

function soundControls() {
  setMuted(state.muted);
  reader.settings(state,save);
  const label=state.muted?'Unmute sound':'Mute sound';
  for (const el of document.querySelectorAll('[data-do=sound]')) {
    el.innerHTML=icon(state.muted?'mute':'volume')+'<span>'+label+'</span>';
    el.setAttribute('aria-label',label);
  }
  if ($('#soundStatus')) {
    $('#soundStatus').textContent='';
    $('[data-do=test-sound]').disabled=state.muted;
  }
}

function settings() {
  modal('Game settings',button('replay',icon('play')+' Replay opening')+
    button('restart','Reset progress','wide danger')+
    `<div class="soundControls">${button('sound','','')}${button('test-sound',icon('play')+' Test sound','')}</div>
    <p id="soundStatus" role="status"></p>`+
    button('motion',state.motion?'Pause motion':'Turn on motion')+
    button('labels',state.labels?'Hide object names':'Show object names')+
    button('update','Refresh game files'));
  soundControls();
}

function opening() {
  sheet.close();
  startFilm(state.motion,()=>{state.intro=true; site();});
}

document.addEventListener('click',async event=>{
  if (event.target.closest('a')) return;
  const el=event.target.closest('[data-do]');
  if (el?.dataset.do==='sound') {
    state.muted=!state.muted;
    soundControls();save();
    if (!state.muted) {startAudio();cue('restored');}
    return;
  }
  startAudio();
  if (!el || el.disabled) return;
  const {do:action,id}=el.dataset;
  if (!$('#opening').hidden) return filmAction(action);
  switch(action) {
    case 'spot': sheet.close(); return inspect(id);
    case 'name':
      if (!names.includes(id)) return;
      state.moth=id;cue('tool');sheet.close();return render();
    case 'next': return follow();
    case 'back': return site();
    case 'again': return practise();
    case 'travel': sheet.close(); return site(id);
    case 'objects':
      if (working) return site();
      return modal(current().title,places(current()).map(([id,name,,,type])=>button('spot',icon(type)+name,'wide object',id)).join(''));
    case 'map': return map();
    case 'kit': return kit();
    case 'fit': sheet.close(); return follow();
    case 'notes': return notebook();
    case 'hint': return hint();
    case 'steps': return step(0);
    case 'step': case 'later': return step(Number(id));
    case 'settings': return settings();
    case 'test-sound': {
      const status=$('#soundStatus');
      status.textContent='Listen for a chime.';
      if (!await cue('restored') && !state.muted) status.textContent='Check your volume and tap Test sound again.';
      return;
    }
    case 'motion': case 'labels': state[action]=!state[action];render();return settings();
    case 'update': return checkForUpdate(el);
    case 'replay': return opening();
    case 'restart':
      modal('Reset progress?','<p>This erases your progress in <strong>The Night Bloom</strong> on this device. You can’t undo this. Settings and other stories stay the same.</p>'+
        button('close','Keep my progress','wide primary')+button('reset','Reset and restart','wide danger'));
      return $('#content [data-do=close]').focus({preventScroll:true});
    case 'reset':
      state={...fresh(),muted:state.muted,narration:state.narration,motion:state.motion,labels:state.labels};
      save();return opening();
    case 'close': return sheet.close();
  }
});

document.addEventListener('keydown',event=>{
  if (sheet.open || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
  if (!$('#opening').hidden) {
    const action={Escape:'skip',ArrowRight:'advance',ArrowLeft:'prev'}[event.key];
    if (action) {event.preventDefault(); filmAction(action);}
    return;
  }
  if (event.key==='Escape') return site();
  if (event.target.matches('input, select')) return;
  const fn={m:map,n:notebook,h:hint,i:kit}[event.key];
  if (fn) fn();
});

soundControls();
if (state.intro) { $('main').hidden=false;site(); }
else opening();
