import { reader } from '../shared/reader.js';
import {startAudio, setMuted, cue} from '../shared/audio.js';
import { rooms, ending } from './story.js';
import { key, load, fresh, route, systemList, room, part, source } from './mission.js';
import { startFilm, filmAction } from './film.js';
import { visitCalf, memories, farewell, lastWave, radioLine } from './calf.js';
import { wildlife } from './wildlife.js';
import { $, icon, art, still, thumbnail, showRoom } from '../shared/stage.js';
import { checkForUpdate } from '../shared/offline.js';
import { controls, mount, report, draft, answer, proof, equation, graph } from './bench.js';

let state=load(), selected='',held='',working=false,step=0,notice='',practice=null;
const sheet=$('#sheet');
const current=()=>room(state.here);
const button=(action,title,cls='wide',id='')=>`<button data-do="${action}" data-id="${id}" class="${cls}">${title}</button>`;
const add=(list,v)=>{if(!list.includes(v)) list.push(v);};
const plan=()=>practice || (state.drafts[state.here]??=draft(current()));
function save(){
  try { localStorage.setItem(key,JSON.stringify(state));$('#warning').hidden=true; }
  catch { $('#warning').hidden=false; }
}
function clear(){
  working=false;
  selected=held=notice='';
  practice=null;
}
function stage(g,r) {
  if (g.done(r)) {
    const item=source(r);
    return item && g.found(item) ? 'taken' : 'done';
  }
  if (r.id==='pier') {
    if (g.found(source(r))) return 'empty';
    if (r===g.here && selected==='case') return 'open';
  }
  if (r.part && g.used(r)) return 'ready';
  return 'start';
}

// Centres and sizes of the interactive objects on the 800 × 440 scene.
const areas = {
  pier:     {station:[366,196,200,252], clue:[655,337,146,142], case:[144,339,188,158]},
  bell:     {station:[532,225,290,338], clue:[733,209,118,162], case:[118,334,218,174], scoutX:356},
  post:     {station:[400,224,364,312], clue:[679,327,136,144]},
  kelp:     {station:[490,240,344,284], clue:[728,277,124,216]},
  mill:     {station:[404,237,248,362], clue:[665,209,258,136]},
  gate:     {station:[416,188,405,338], clue:[730,225,110,144], case:[120,338,178,166]},
  chart:    {station:[128,221,252,378], clue:[697,307,176,184]},
  reef:     {station:[374,266,606,262], clue:[734,309,108,158], scoutX:330},
  trench:   {station:[152,224,284,258], clue:[687,322,142,148], scoutX:358},
  crossing: {station:[360,293,156,200], clue:[676,355,190,118], scoutX:120}
};
// The calf swims to a different spot after a repair. The mill and chart
// show pictures of whales rather than the calf herself.
function calfAt(g){
  const id=g.here.id, done=g.done(g.here);
  switch(id){
    case 'pier':return done && [id,693,338,149,143];
    case 'bell':return done ? [id,218,198,148,120] : [id,146,185,230,232];
    case 'post':return done && [id,98,159,155,136];
    case 'kelp':return done ? ['ribbon',162,166,284,220] : [id,185,232,214,180];
    case 'gate':return done && [id,445,204,164,158];
    case 'reef':return done ? ['beam',410,184,302,206] : [id,393,220,308,216];
    case 'trench':return done ? [id,499,147,136,130] : ['echo',650,111,144,148];
    case 'crossing':return done ? ['goodbye',170,283,260,256] : [id,162,206,180,150];
  }
}
function places(g){
  const r=g.here, item=source(r), area=areas[r.id];
  const calf=calfAt(g);
  const clue=r.id==='pier'&&calf ? [538,349,138,120] : area.clue;
  const spots=[
    ['station',r.friend||r.device,...area.station,g.done(r),r.friend?'talk':'search'],
    ['clue',r.clue[0],...clue,state.seen.includes(r.id),'search'],
    ['lumen','Lumen',area.scoutX??685,73,142,120,false,'talk']
  ];
  if(item && g.available(r)) spots.push(['case','Case',...area.case,g.found(item),'kit']);
  if(calf) spots.push(['calf','Calf',...calf.slice(1),false,'call']);
  return spots;
}
function marker([id,label,x,y,w,h,checked,type],next) {
  return `<button data-do="spot" data-id="${id}" aria-label="${label}" class="mark ${next.spot===id?'gold':''} ${selected===id?'active':''} ${checked?'done':''}" style="left:${x/8}%;top:${y/4.4}%;width:${w/8}%;height:${h/4.4}%"><span>${icon(checked?'check':type)}<small>${label}</small></span></button>`;
}
function render(){
  const g=route(state),r=g.here,n=g.next(selected,held);
  document.body.classList.toggle('still',!state.motion);
  const score=systemList.filter(g.done).length;
  $('#progress').innerHTML=`<div>Systems <b>${score} / 8</b></div><div class="segments">${systemList.map(s=>`<span class="${g.done(s)?'online':s===r?'current':''}"></span>`).join('')}</div>`;
  $('#deck').textContent=practice?'PRACTICE':r.rows?'SITE 0'+(systemList.indexOf(r)+1):'CREW';
  $('#room').textContent=r.title;
  $('#count').textContent=g.inventory.length;
  $('[data-do=kit]').classList.toggle('chosen',!!held);
  $('#adventure').classList.toggle('working',working);
  $('#radio').hidden=working;
  $('#scene').onclick=null;
  $('#scene').classList.toggle('minimal',!state.labels);
  $('[data-do=objects]').innerHTML=working?icon('back')+' Site':icon('search')+' Look';
  if (working) {
    $('#panel').innerHTML='<div class="preview">'+thumbnail(r,stage(g,r))+'</div>'+controls(r);
    mount(r,plan(),save,reader.feedback);
    reader.room(r.task, 'Row A. ' + equation(r,0) + '. Row B. ' + equation(r,1) + '.');
  } else {
    showRoom(r,stage(g,r),places(g).map(s=>marker(s,n)).join(''));
    const item=source(r),done=g.done(r);
    let speaker=r.speaker, line=radioLine(r,done,state.whale);
    if(r.friend&&!done&&g.found(part(r.part))) line=r.id==='post'
      ? 'You found my coil! Fit it here and I can listen for the baby whale’s family.'
      : 'That’s Grandad’s key! Pass it over and I’ll show you his map of the winter crossing.';
    if (notice) {speaker='Pip';line=notice;}
    if (selected==='lumen'){speaker='Lumen';line=done?'Two green flashes. Lumen has marked this site on your map.':'Lumen sweeps a gold beam across the next thing to try.';}
    const face=speaker.toLowerCase();
    $('#radio').innerHTML=art(face)+`<div><b>${speaker}</b><small>${({Nia:'Aster School',Tess:'Radio rover',Pip:'Maintenance drone',Lumen:'Scout'})[speaker]}</small><p>${line}</p></div>`;
    let kind=done?'Complete':'Goal',title=done?r.title+' restored':r.goal,text=n.guide;
    if (done && r.friend) title=r.friend+' is ready';
    if (g.complete && r.id==='crossing') {kind='Mission complete';title='Home together';}
    if (selected==='clue') {kind='Discovery';[title,text]=r.clue;}
    if (selected==='case') {
      kind=g.found(item)?'Collected':'Found item';
      title=item.name;text=g.found(item)?n.guide:item.detail;
    }
    if (selected==='lumen') {kind='Scout report';title='Lumen';}
    if (selected==='station'&&!done) {kind=r.friend?'Crew':'Equipment';title=r.friend||r.device;}
    if (held) {kind='In hand';title=part(held).name;text=part(held).detail;}
    if (held || selected==='clue' || selected==='case') reader.room(notice, text);
    else if (done && r.rows && !selected) {
      const [x,y] = answer(r);
      reader.room('Both rows match. x = ' + x + ', and y = ' + y + '.', {text:line,speaker}, text);
    } else reader.room({text:line,speaker}, text);
    const solved=done&&r.rows&&!selected&&!held;
    const bypass=selected==='clue'||held;
    $('#panel').innerHTML=`<div class="leadHead"><div><small class="eyebrow">${kind}</small><h2>${title}</h2></div>
      ${selected||held?'<button data-do="away" aria-label="Back to site">'+icon('close')+'</button>':''}</div>
      ${solved?'<div class="verified">'+icon('check')+' Both match &nbsp; x = '+answer(r)[0]+' &nbsp; y = '+answer(r)[1]+'</div>':''}
      <p>${text}</p>${button('next',n.label+icon('arrow'),'wide primary')}
      ${bypass?button('away',held?'Put away':'Back to site','wide secondary'):''}
      ${solved?button('again','Practise this puzzle','wide secondary'):''}
      ${!done&&!held&&!selected?`<div class="clues"><small>Clues · ${state.seen.includes(r.id)?1:0}/1</small>${button('spot',(state.seen.includes(r.id)?icon('check'):icon('search'))+r.clue[0],'','clue')}</div>`:''}`;
  }
  wildlife(working?null:r.id,g.done(r),state.motion);
  const viewport=$('#adventure');
  viewport.scrollTop=0;
  if(!working) {
    const gap=$('#panel .primary').getBoundingClientRect().bottom-viewport.getBoundingClientRect().bottom;
    if(gap>0 && innerWidth<660) viewport.scrollTop=gap+8;
  }
  save();
}

function travel(id){
  if(!room(id)||!route(state).open(room(id))) return;
  if(id!==state.here) cue('travel');
  clear();state.here=id;render();
}
function fit(){
  const g=route(state),r=g.here;
  if(!g.inventory.some(i=>i.id===r.part)) return;
  cue('tool');
  add(state.used,r.part);
  if(r.friend) add(state.done,r.id);
  clear();
  if(r.rows) notice='The lamps have power. Find an x and a y that make both equations true.';
  render();
}
function inspect(id) {
  const g=route(state),r=g.here;
  if(!places(g).some(s=>s[0]===id)) return;
  if(id==='calf') {
    const [scene]=calfAt(g);
    if(scene==='goodbye') return finale(true);
    return visitCalf(scene,state.whale,modal,()=>{
      save();
      // Keep the focused marker, current tool and puzzle in place behind the sheet.
      if(!notice && selected!=='lumen') $('#radio p').textContent=radioLine(r,g.done(r),state.whale);
    });
  }
  if (held) {
    if(id==='station'&&held===r.part) return fit();
    cue('retry');
    notice='That doesn’t fit here. Tap Put away or try the large button.';
    return render();
  }
  notice='';selected=id;
  if(id==='station' && !g.done(r)){
    if(r.part && !g.used(r) && g.found(part(r.part))) return fit();
    if(r.rows && (!r.part||g.used(r))) {clear();working=true;}
  }
  cue('inspect');
  if(id==='clue') add(state.seen,r.id);
  render();
}
function follow() {
  const g=route(state), n=g.next(selected,held);
  switch(n.action) {
    case 'case':return inspect('case');
    case 'take':{
      const item=source(g.here);
      cue('tool');
      add(state.found,item.id);clear();notice=item.name+' added to your kit.';return render();
    }
    case 'fit':return fit();
    case 'travel':{
      const inHand=held;travel(n.id);
      if(inHand){held=inHand;render();}
      return;
    }
    case 'work':return inspect('station');
    case 'end':return finale();
  }
}
function submit(){
  if(!working) return;
  const r=current(),d=plan(),error=report(r,d);
  if(error) {
    cue('retry');
    $('#feedback').className='error';$('#feedback').textContent=error;
    reader.feedback(error);return;
  }
  cue('restored');
  const review=!!practice;
  add(state.done,r.id);clear();render();
  if(review) return modal('Both readings match',`<pre>${proof(r,d)}</pre>${button('close','Back to site','wide primary')}`, 'Both readings match.', proof(r,d));
  if(route(state).complete) finale();
}
function modal(title,html,...lines){
  $('#sheetTitle').textContent=title;$('#content').innerHTML=html;
  const prompt=$('#content .visit p, #content .ending p');
  if(prompt) {
    prompt.id='whaleText';
    $('#sheetTitle').setAttribute('aria-describedby',prompt.id);
  } else $('#sheetTitle').removeAttribute('aria-describedby');
  if(!sheet.open) sheet.showModal();
  $('#content').scrollTop=0;
  reader.dialog(...lines);
}
function map(){
  const g=route(state);
  modal('Sea map',`<div class="controls"><p>You can start with the forest or the mill.</p>${button('restart','Reset progress','danger')}</div>
    <div class="map">${rooms.map(r=>{
    const status=g.done(r)?'Restored':g.open(r)?r.goal:'Needs '+r.needs.filter(id=>!g.done(room(id))).map(id=>room(id).title).join(' + ');
    return `<button data-do="travel" data-id="${r.id}" ${g.open(r)?'':'disabled'} class="${r===g.here?'here':''}">
      ${thumbnail(r,stage(g,r))}<div><small>${r===g.here?'You are here':g.done(r)?'Complete':g.open(r)?'Open':'Locked'}</small><strong>${r.title}</strong><span>${status}</span></div></button>`;
  }).join('')}</div>`);
}
function kit(){
  const g=route(state);
  modal('Your kit',!g.inventory.length?'<div class="tip">'+art('case')+'<p>Look for orange cases. Tools stay here until you use them.</p></div>':
    '<p>Choose a tool, then tap the person or object that needs it.</p>'+g.inventory.map(i=>button('hold',art(i.icon)+`<div><strong>${i.name}</strong><p>${i.detail}</p></div>`,'wide item',i.id)).join(''));
}
function notebook(){
  const g=route(state);
  const entries=[];
  for(const r of rooms) {
    if(state.seen.includes(r.id)) entries.push(`<article><strong>${r.title} · ${r.clue[0]}</strong><p>${r.clue[1]}</p></article>`);
    if(g.done(r)) {
      const [x,y]=r.rows?answer(r):[];
      entries.push(`<article><small>${r.title}</small><p>${r.result}</p>${r.rows?`<pre>x = ${x}    y = ${y}\n${proof(r,{x,y})}</pre>`:''}</article>`);
    }
  }
  modal('Notebook',button('replay',icon('play')+' Replay opening')+`<article><small>Next step</small><p>${working?g.here.task:g.next(selected,held).guide}</p></article>`+memories(state.whale)+entries.reverse().join(''),
    working ? g.here.task : g.next(selected,held).guide);
}
function steps(i) {
  const r=current();
  step=i;
  const [x,y]=answer(r);
  const [math,text]=r.hints[i]||[proof(r,{x,y}),`Try x = ${x} and y = ${y} in both rows. Both sides of each equation now match.`];
  modal('Pip’s sketchbook',`<small>${r.title} · Step ${i+1} of 4</small><p class="example">${equation(r,0)} &nbsp; &nbsp; ${equation(r,1)}</p><pre>${math}</pre><p>${text}</p>
    <div class="controls">${i?button('earlier','Back',''):''}${i===3?button('close','Try it','primary'):button('later',i===2?'Check both':'Next step'+icon('arrow'),'primary')}</div>`,
    {text, speaker:'Pip'}, math);
}
function hint(){
  const g=route(state),d=working?plan():null;
  const text=d?g.here.hints[Math.min(2,d.hint)][1]:g.next(selected,held).guide;
  if(d) {d.hint=Math.min(3,d.hint+1);save();}
  modal('Ask Pip',`<div class="tip">${art('pip')}<p>${text}</p></div>`+
    (d?button('steps','Show me the steps'):'')+(d&&d.hint<3?button('hint','Next hint','wide primary'):button('close','Back to work','wide primary')), {text,speaker:'Pip'});
}
function soundControls() {
  reader.settings(state, save);
  const label = state.muted ? 'Unmute sound' : 'Mute sound';
  const symbol = icon(state.muted ? 'mute' : 'volume');
  const opening = $('#opening [data-do=sound]');
  opening.innerHTML = symbol + '<span>' + label + '</span>';
  opening.setAttribute('aria-label',label);
  const control = $('#content [data-do=sound]');
  if (control) {
    control.innerHTML = symbol + label;
    $('[data-do=test-sound]').disabled = state.muted;
    $('#soundStatus').textContent = '';
  }
}
async function testSound() {
  const status = $('#soundStatus');
  status.textContent = 'Listen for a sonar ping. If you hear nothing, check your volume and headphones.';
  const played = await cue('restored');
  if (!played && !state.muted && !document.hidden) {
    status.textContent = 'Sound didn’t start. Tap Test sound to try again.';
  }
}
function settings(){
  modal('Game settings',button('replay',icon('play')+' Replay opening')+
    button('restart','Reset progress','wide danger')+
    `<div class="soundControls">${button('sound','','')}${button('test-sound',icon('play')+' Test sound','')}</div>
    <p id="soundStatus" role="status"></p>`+
    button('motion',state.motion?'Pause motion':'Turn on motion')+button('labels',state.labels?'Hide object names':'Show object names')+
    button('update','Refresh game files')+
    '<article><strong>Play on iPhone or iPad</strong><p>In Safari, tap Share, then Add to Home Screen. Open the game once while online. You can then play offline. This browser or app saves your progress.</p></article>');
  soundControls();
}
function chart(index){
  const [x,y,title,math,explain]=[
    [3,6,'The calf’s path','A    x + y = 9     ✓','Go 3 across and 6 up. The calf passes here because 3 + 6 = 9. Her mum’s path is the dashed line. It misses this point.'],
    [6,1,'Her mum’s path','B    y = x − 5     ✓','Go 6 across and 1 up. Her mum swims here because 1 = 6 − 5. The calf misses this spot because 6 + 1 is only 7.'],
    [7,2,'One pair for both paths','A    7 + 2 = 9     ✓\nB    2 = 7 − 5     ✓','At (7, 2), both whales reach the beacon. Both equations work with the same x and y. That’s how you solve simultaneous equations.']
  ][index];
  modal('Nia’s chart',`<small>${index+1} of 3 · ${title}</small>${graph(room('crossing'),{x,y})}
    <pre>${math}</pre><p>${explain}</p><div class="controls">${index?button('chart','Back','',index-1):''}
    ${index===2?button('close','Explore the sea','primary'):button('chart','Next'+icon('arrow'),'primary',index+1)}</div>`,
    {text:explain,speaker:'Nia'});
}
function finale(goodbye=false){
  const whale=state.whale;
  const scene=goodbye ? farewell(whale) : still('reunion')+'<small>Nia · Moon Pier</small><p>'+ending(whale)+'</p>'+
    button('goodbye',icon('call')+' Say goodbye','wide farewell');
  modal('Home together',`<div class="ending">${scene}${button('chart','See how the equations worked','wide primary',0)}${button('close','Explore the sea')}</div>`,
    {text:goodbye ? lastWave(whale) : ending(whale),speaker:'Nia'});
  if(goodbye) {
    whale.goodbye=true;
    save();
    $('#sheetTitle').focus({preventScroll:true});
    cue('call-'+(whale.hello||'sl'));
  }
}
function opening(){
  sheet.close();
  startFilm(state.motion,()=>{state.intro=true;render();});
}
function start() {
  setMuted(state.muted);
  soundControls();
  clear();
  if(!state.intro) opening();
  else { $('main').hidden=false;render(); }
}
document.addEventListener('click',e=>{
  const sound = e.target.closest('[data-do=sound]');
  if (sound) {
    state.muted = !state.muted;
    setMuted(state.muted);
    soundControls();
    save();
    if (!state.muted) { startAudio(); cue('restored'); }
    return;
  }
  if (e.target.closest("a")) return;
  startAudio();
  if (e.target.closest('[data-op],[data-dial],#scene #plot')) cue('inspect');
  const el=e.target.closest('button[data-do]');
  if(!el || el.disabled) return;
  const {do:a,id}=el.dataset;
  if (!$('#opening').hidden) { cue('inspect'); return filmAction(a); }
  switch(a) {
    case 'spot':sheet.close();return inspect(id);
    case 'next':return follow();
    case 'travel':sheet.close();return travel(id);
    case 'away':clear();return render();
    case 'again':clear();practice=draft(current());working=true;return render();
    case 'submit':return submit();
    case 'objects':
      if(working) {clear();return render();}
      return modal(current().title,places(route(state)).map(([id,name,,,,,,type])=>button('spot',icon(type)+name,'wide object',id)).join(''));
    case 'map':return map();
    case 'kit':return kit();
    case 'hold':sheet.close();clear();held=id;return render();
    case 'notes':return notebook();
    case 'goodbye':return finale(true);
    case 'chart':return chart(Number(id));
    case 'hint':return hint();
    case 'steps':return steps(0);
    case 'later':return steps(step+1);
    case 'earlier':return steps(step-1);
    case 'settings': return settings();
    case 'test-sound': return testSound();
    case 'update': return checkForUpdate(el);
    case 'motion':case 'labels':state[a]=!state[a];render();return settings();
    case 'replay':return opening();
    case 'restart':
      modal('Reset progress?','<p>This will erase your progress in <strong>The Glass Sea</strong> on this device. You can’t undo this. Your settings and other saves stay the same.</p>'+
        button('close','Keep my progress','wide primary')+button('reset','Reset and restart','wide danger'));
      return $('#content [data-do=close]').focus({preventScroll:true});
    case 'reset':sheet.close();state={...fresh(),motion:state.motion,labels:state.labels,muted:state.muted,narration:state.narration};save();return start();
    case 'close':return sheet.close();
  }
});
document.addEventListener('keydown',e=>{
  if(sheet.open||e.repeat||e.ctrlKey||e.metaKey||e.altKey) return;
  if (!e.target.closest('a, [data-do=sound]')) startAudio();
  if(!$('#opening').hidden){
    const a={Escape:'skip',ArrowLeft:'prev',ArrowRight:'advance'}[e.key];
    if(a){e.preventDefault();filmAction(a);}
    return;
  }
  if(e.key==='Escape'){clear();render();return;}
  if(working){
    const dial={ArrowUp:'y+',ArrowDown:'y-',ArrowRight:'x+',ArrowLeft:'x-'}[e.key];
    if(dial){e.preventDefault();$('[data-dial="'+dial+'"]').click();return;}
  }
  const fn={m:map,n:notebook,i:kit,h:hint}[e.key];
  if(fn) fn();
});
start();
