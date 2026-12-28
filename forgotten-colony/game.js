import { reader } from '../shared/reader.js';
import {startAudio, setMuted, cue} from '../shared/audio.js';
import {blank, mount, example} from './blueprint.js';
import story from './story.js';
import {Mission, rooms, systems, roomBy, itemBy, clues, device, load, saveKey, add, fresh, check} from './mission.js';
import { startFilm, filmAction } from './film.js';
import { $, icon, art, still, thumbnail, showRoom } from '../shared/stage.js';
import { checkForUpdate } from '../shared/offline.js';

let game = new Mission(load());
let state = game.state;
let selected, held, message, step = 0;
const sheet = $('#sheet');
const button = (action, label, cls='', key='') =>
  `<button class="${cls}" data-do="${action}" data-id="${key}">${label}</button>`;
const spotBy = id => game.room.hotspots.find(s => s.id === id);
const lead = () => game.next(selected,held);
const shortNames = {
  rim:'Lights', 'landing-case':'Case', 'landing-log':'Log', 'habitat-case':'Case',
  'greenhouse-detail':'Tray', 'habitat-log':'Message','research-case':'Case','research-log':'Log',
  'reservoir-detail':'Sealant','reservoir-log':'Gauge','depot-case':'Case','relay-log':'Log',
  'dome-detail':'Fence','dome-log':'Drawing','lift-log':'Register','tram-case':'Parts'
};

function persist() {
  try { localStorage.setItem(saveKey,JSON.stringify(state)); $('#warning').hidden = true; }
  catch { $('#warning').hidden = false; }
}

function say(text, speaker='Pip') { message = {text, speaker}; }
function arrive() {
  const r = game.room;
  held = selected = null;
  if (game.complete) return say(story.completeDialogue);
  if (game.done()) return say(lead().guide);
  if (r.id==='landing' && !game.found('reel')) return say(story.opening);
  if (!game.crewReady) return say('Tess needs her radio and Nia needs the orchard plans. They can help us run the lift.');
  if (r.id==='tram' && game.found('coil')) return say(lead().guide);
  const friend = r.hotspots.find(s=>s.kind==='character');
  if (friend && game.used(friend.id)) return say(friend.afterText,friend.title);
  say(r.entryDialogue,r.entrySpeaker);
}

function marker(s,next) {
  const locked = game.locked(s);
  const suggested = s.id === next.target;
  const done = (s.itemId && game.found(s.itemId)) || (s.kind === 'device' && game.done()) ||
    (s.kind === 'character' && game.helping(s.id)) || (s.kind === 'detail' && game.seen(s.id));
  const symbol = locked ? 'lock' : done ? 'check' : s.kind === 'exit' ? 'arrow' : s.kind === 'character' ? 'talk' : 'search';
  const name = shortNames[s.id] || (s.kind === 'exit' && s.title.includes('passage') ? 'Exit' : s.title);
  const title = s.kind === 'exit' ? 'Go to ' + roomBy(s.targetRoomId).title : s.title;
  const cls = [suggested?'gold':'', selected===s?'active':'', done?'done':'', locked?'locked':'',s.x>600?'edge':''].join(' ');
  return `<button class="mark ${cls}" style="left:${(s.x+s.width/2)/8}%;top:${(s.y+s.height/2)/4.4}%;width:${s.width/8}%;height:${s.height/4.4}%"
    data-do="spot" data-id="${s.id}" aria-label="${title}${locked?', locked':''}" title="${title}">
    <span>${icon(symbol)}<small>${locked && s.kind==='exit' ? '' : name}</small></span></button>`;
}

function render() {
  const r = game.room, next = lead();
  document.body.classList.toggle('still',!state.motion);
  $('#progress').innerHTML = `<div>Sites <b>${state.solved.length} / 8</b></div><div class="segments">${systems.map(x =>
    `<span class="${game.done(x)?'online':r===x?'current':''}"></span>`).join('')}</div>`;
  $('#deck').textContent = r.puzzle ? 'SITE 0' + (rooms.indexOf(r)+1) : 'EXPLORE';
  $('#room').textContent = r.title;
  $('#scene').classList.toggle('minimal',!state.labels);
  showRoom(r, game.stage(), r.hotspots.map(s => marker(s,next)).join(''));
  const speaker = message.speaker;
  const face = speaker.toLowerCase();
  $('#radio').innerHTML = `${art(face)}<div><b>${speaker}</b><small>${{Tess:'Radio rover',Nia:'Aster School',Pip:'Maintenance drone'}[speaker]}</small><p>${message.text}</p></div>`;
  $('#count').textContent = game.inventory.length;
  $('[data-do=kit]').classList.toggle('chosen',!!held);
  const selectedInfo = selected && !held;
  const kind = held ? 'In hand' : !selected ? (game.done()?'System restored':'Goal') :
    ({exit:'Passage locked',pickup:game.found(selected.itemId)?'Collected':game.locked(selected)?'Locked':'Found item',
      character:'Crew',detail:'Clue',device:game.done()?'System restored':'Equipment'})[selected.kind];
  const title = held ? itemBy(held).name : selectedInfo ? selected.title : game.objective();
  let text = selected ? game.describe(selected) : r.briefing;
  if (held) text = 'Tap the person or object that needs this. You can also put it away.';
  else if (selected?.kind === 'character') text = next.guide;
  else if (selected?.kind === 'device' && !game.crewReady) text = 'Help Tess fix her radio and give Nia the plans for the fruit trees.';
  else if (!selected && (game.done() || !r.puzzle || game.complete)) text = next.guide;
  const showGuide = next.guide && next.guide !== text && next.guide !== message.text && !held && !['answer','take','finale'].includes(next.action);
  const details = clues(r);
  $('#panel').innerHTML = `<div class="leadHead"><div><small class="eyebrow">${kind}</small><h2>${title}</h2></div>
    ${selected || held ? '<button data-do="dismiss" aria-label="Back to room">'+icon('close')+'</button>' : ''}</div>
    <p>${text}</p>
    ${next.action === 'answer' ? answerPanel(r) :
      (selected?.kind === 'device' && game.done() ? `<div class="solved">${icon('check')} Correct <strong>${r.puzzle.solution}</strong></div>` : '') +
      (showGuide ? `<p class="guide">${next.guide}</p>` : '') +
      button('next',next.label + icon('arrow'),'primary wide')}
    ${held && next.action !== 'away' ? button('away','Put away','wide secondary') : ''}
    ${r.puzzle && (game.done() || next.action === 'answer') ? button('steps','Show me the steps','wide secondary') : ''}
    ${!selected && !held && !game.done() ? `<div class="clues"><small>Clues · ${details.filter(s=>game.seen(s.id)).length}/${details.length}</small>
       ${details.map(s=>button('spot', (game.seen(s.id)?icon('check'):'') + s.title,'',s.id)).join('')}</div>` : ''}`;
  const solving = next.action==='answer';
  $('#adventure').classList.toggle('working',solving);
  $('#radio').hidden=solving;
  $('[data-do=objects]').innerHTML = solving ? icon('back')+' Site' : icon('search')+' Look';
  if (solving) {
    const plan = state.plans[r.id] ??= blank(r.id);
    mount($('#scene'),r.id,plan,()=>{
      cue('inspect');
      if(r.id==='dome') $('#reading').textContent='';
      persist();
    });
    $('#panel .leadHead').remove();
    $('#panel > p').remove();
  }
  if ($('#answer')) {
    $('#answer').value = state.drafts[r.id] || '';
    preview();
  }
  if (next.action === 'answer') {
    reader.room(r.puzzle.question);
  } else if (next.action === 'take') {
    reader.room(text, next.label);
  } else if (held) {
    reader.room(message, text);
  } else if (selected?.kind === 'device' && game.done()) {
    reader.room('Correct. ' + r.puzzle.solution + '.', message, next.guide);
  } else if (['detail','exit','device'].includes(selected?.kind) || (selected && game.locked(selected))) {
    reader.room(text, next.guide);
  } else {
    reader.room(message, next.guide);
  }
  // Keep the suggested action above the tool bar on short screens.
  const viewport = $('#adventure');
  viewport.scrollTop = 0;
  if (!solving && (selected || held) && viewport.scrollHeight > viewport.clientHeight) {
    const cutoff = viewport.getBoundingClientRect().bottom - 10;
    const bottom = $('#panel .primary').getBoundingClientRect().bottom;
    if (bottom > cutoff) viewport.scrollTop = bottom - cutoff;
  }
  persist();
}

function answerPanel(r) {
  const question = '<strong>'+r.puzzle.question+'</strong>';
  const controls = r.id==='dome' ? question : `<label for="answer">${r.puzzle.question}</label>
    <div class="stepper"><button type="button" aria-label="Decrease" data-do="minus">−</button>
    <div><input id="answer" type="text" inputmode="decimal" enterkeyhint="done" maxlength="48" autocomplete="off" placeholder="?" aria-describedby="units">
    <span id="units">${r.puzzle.units}</span></div>
    <button type="button" aria-label="Increase" data-do="plus">+</button></div>`;
  return `<form id="solve">${controls}
    <div id="reading" aria-live="polite"></div>
    <button type="submit" class="primary wide">${r.puzzle.actionLabel} ${icon('arrow')}</button></form>`;
}
function preview() {
  const input = $('#answer'), output = $('#reading');
  output.className = '';
  output.textContent = '';
  state.drafts[state.room] = input.value;
  persist();
}
function submit() {
  if (!game.ready || selected !== device(game.room)) return;
  const r = game.room, p = r.puzzle;
  const input = $('#answer');
  const error = check(r,input?.value,state.plans[r.id]);
  if (error) {
    cue('retry');
    $('#reading').className = 'error';
    $('#reading').textContent = error;
    reader.feedback($('#reading').textContent);
    input?.select();
    return;
  }
  cue('restored');
  input?.blur();
  add(state.solved,r.id);
  say(p.companionReaction,p.reactionSpeaker);
  render();
  if (game.complete) finale();
  window.scrollTo(0,0);
}
function travel(id) {
  if (!game.open(roomBy(id))) return;
  if (id !== state.room) cue('travel');
  state.room = id;
  add(state.visited,id);
  arrive();
  render();
  window.scrollTo(0,0);
}
function inspect(s) {
  if (!s) return;
  if (held && (held !== s.requiredItemId || game.used(s.id))) {
    cue('retry');
    say('That doesn’t fit here. Try another object or put the item away.');
    render();
    return;
  }
  if (s.kind === 'exit' && !game.locked(s)) return travel(s.targetRoomId);
  cue(held ? 'tool' : 'inspect');
  selected = s;
  add(state.seen,s.id);
  if (held) {
    add(state.used,s.id);
    held = null;
    say(s.activationText,s.kind === 'character' ? s.title : 'Pip');
  } else if (s.kind === 'character') {
    let text = game.describe(s);
    if (!game.used(s.id) && game.found(s.requiredItemId)) text = s.id==='tess' ?
      'You’ve got a spare radio coil! Could you fit it? I need to talk to the school lift crew.' :
      'You found my drawing! Can you send it down? I’ll mark the place for Grandad’s tree.';
    if (game.complete) text = s.id==='nia'?'Grandad’s found a sunny spot beside the pear tree. Come sit with us!':'All 100 children are back outside. Best day on the job.';
    say(text,s.title);
  } else if (s.kind === 'device' && game.ready) say('Try the drawing or tap Ask Pip for a hint.');
  else if (s.kind === 'pickup' && !game.found(s.itemId) && !game.locked(s)) say('That looks useful! Take it to keep it in your kit.');
  else say(lead().guide || 'Let’s check the other clues.');
  render();
}
function follow() {
  const n = lead(), target = spotBy(n.target);
  switch(n.action) {
    case 'travel': return travel(n.to);
    case 'inspect': return inspect(target);
    case 'fit':
      if (game.inventory.some(i => i.id === target.requiredItemId)) {
        held = target.requiredItemId;
        inspect(target);
      }
      return;
    case 'take':
      cue('tool');
      add(state.found,target.itemId);
      say(target.activationText || itemBy(target.itemId).description);
      break;
    case 'away': arrive(); break;
    case 'answer': return submit();
    case 'finale': return finale();
  }
  render();
}

function modal(title,html,...lines) {
  $('#sheetTitle').textContent = title;
  $('#content').innerHTML = html;
  if (!sheet.open) sheet.showModal();
  $('#content').scrollTop = 0;
  reader.dialog(...lines);
}
function map() {
  const route = ['landing','tram','relay','greenhouse','habitat','solar','lift','research','depot','reservoir','dome'];
  modal('Colony map', `<div class="controls"><p>Choose an open site.</p>${button('restart','Reset progress','danger')}</div>
    <div class="map">${route.map(roomBy).map(r =>
    `<button data-do="travel" data-id="${r.id}" ${!game.open(r)?'disabled':''} class="${game.room===r?'here':''}">
    ${thumbnail(r,game.stage(r))}<div><small>${r===game.room?'You are here':game.done(r)?'Restored':!game.open(r)?'Locked':r.puzzle?'Open':'Crew'}</small>
    <strong>${r.title}</strong><span>${game.open(r)?game.objective(r):'Needs '+r.requiredRooms.filter(id=>!game.done(roomBy(id))).map(id=>roomBy(id).title).join(' + ')}</span></div></button>`).join('')}</div>`);
}
function kit() {
  modal('Your kit', game.inventory.length ? `<p>Select an item, then tap the person or object that needs it.</p>${game.inventory.map(i=>
    button('hold',`${art(i.icon)}<div><strong>${i.name}</strong><p>${i.description}</p></div>`,'item wide',i.id)).join('')}` :
    '<p>Items you take will appear here. Look for the orange cases.</p>');
}
function notes() {
  const entries = [['Pip’s first message',story.opening]];
  for (const r of rooms) {
    for (const s of r.hotspots.filter(s => game.seen(s.id) && s.kind !== 'exit' && s.kind !== 'device'))
      entries.push([r.title + ' · ' + s.title, game.describe(s,r)]);
    if (game.done(r)) entries.push([r.title + ' · ' + r.puzzle.solution,r.puzzle.resolution]);
  }
  if (game.complete) entries.push(['First light',story.finale]);
  modal('Notebook',`${button('replay',icon('play')+' Replay opening','wide')}<article><small>Next step</small><p>${lead().guide || lead().label}</p></article>
    ${entries.reverse().map(([name,text])=>`<article><strong>${name}</strong><p>${text}</p></article>`).join('')}`, lead().guide || lead().label);
}
function objects() {
  modal(game.room.title,game.room.hotspots.map(s=>button('spot',
    icon(game.locked(s)?'lock':s.kind==='exit'?'arrow':s.kind==='character'?'talk':game.seen(s.id)?'check':'search') +
    (s.kind==='exit'?'Go to '+roomBy(s.targetRoomId).title:s.title),'wide object',s.id)).join(''));
}
function steps(index) {
  step = index;
  const r=game.room, frames=r.puzzle.hints;
  modal('Pip’s sketchbook',`<small>${r.puzzle.name} · Step ${index+1} of ${frames.length}</small>
    <p>${r.puzzle.question}</p>${example(r.id,index)}
    <p>${frames[index]}</p>
    <div class="controls">${index ? button('earlier','Back') : ''}${index<frames.length-1 ? button('later','Next step '+icon('arrow'),'primary') : button('close','Back to work','primary')}</div>`, frames[index]);
}
function hint() {
  const hints = game.room.puzzle?.hints;
  const solving = lead().action === 'answer';
  const n = state.hints[state.room] || 0;
  if (solving && n >= hints.length) return steps(0);
  if (solving) state.hints[state.room] = n+1;
  const text = solving ? hints[n] : lead().guide || lead().label;
  persist();
  modal('Pip’s hint',`<div class="tip">${art('pip')}<p>${text}</p></div>
    ${solving ? button('steps','Show me the steps','wide') : ''}${solving && n+1<hints.length ? button('hint','Next hint','primary wide') : button('close','Back to room','primary wide')}`, {text, speaker:'Pip'});
}
function soundControls() {
  reader.settings(state, persist);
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
  status.textContent = 'Listen for a bright chirp. If you hear nothing, check your volume and headphones.';
  const played = await cue('restored');
  if (!played && !state.muted && !document.hidden) {
    status.textContent = 'Sound didn’t start. Tap Test sound to try again.';
  }
}
function settings() {
  modal('Game settings', `${button('replay',icon('play')+' Replay opening','wide')}
    ${button('restart','Reset progress','wide danger')}
    <div class="soundControls">${button('sound','','')}${button('test-sound',icon('play')+' Test sound','')}</div>
    <p id="soundStatus" role="status"></p>
    ${button('motion',state.motion?'Pause motion':'Turn on motion','wide')}
    ${button('labels',state.labels?'Hide object names':'Show object names','wide')}
    ${button('update','Refresh game files','wide')}
    <article><strong>Play on iPhone or iPad</strong><p>In Safari, tap Share and choose Add to Home Screen. Tap View More if needed. Turn on Open as Web App and tap Add.</p>
    <p>Open the game once while online. You can then play offline. This browser or app saves your progress.</p></article>`);
  soundControls();
}
function finale() {
  modal('Aster’s first morning',`<div class="ending">${still('orchard')}<small>The school orchard</small><p>${story.finale}</p>${button('close','Explore Aster','primary wide')}</div>`, story.finale);
}
function start() {
  setMuted(state.muted);
  soundControls();
  $('main').hidden = !state.intro;
  arrive();
  render();
  if (!state.intro) intro();
  else if (game.complete) finale();
}
function intro() {
  sheet.close();
  startFilm(state.motion, () => {
    state.intro = true;
    render();
    window.scrollTo(0,0);
  });
}

document.addEventListener('click',event => {
  const sound = event.target.closest('[data-do=sound]');
  if (sound) {
    state.muted = !state.muted;
    setMuted(state.muted);
    soundControls();
    persist();
    if (!state.muted) { startAudio(); cue('restored'); }
    return;
  }
  if (event.target.closest("a")) return;
  startAudio();
  const el = event.target.closest('button[data-do]');
  if (!el) return;
  const {do:action, id} = el.dataset;
  if (!$('#opening').hidden) { cue('inspect'); return filmAction(action); }
  switch (action) {
    case 'close': return sheet.close();
    case 'spot': sheet.close(); return inspect(spotBy(id));
    case 'travel': sheet.close(); return travel(id);
    case 'next': return follow();
    case 'dismiss': case 'away': arrive(); return render();
    case 'plus': case 'minus': {
      cue('inspect');
      const input = $('#answer');
      const delta = state.room==='reservoir' ? 1 : 10;
      const n = Number(input.value.replace(',','.')) || 0;
      input.value = Math.max(0,Math.min(99990,Math.round(n*10)+(action==='plus'?delta:-delta)))/10;
      return preview();
    }
    case 'hold':
      sheet.close();
      selected = null;
      held = id;
      say(itemBy(id).description);
      return render();
    case 'map': return map();
    case 'kit': return kit();
    case 'notes': return notes();
    case 'objects': if (lead().action==='answer') { arrive(); return render(); } return objects();
    case 'hint': return hint();
    case 'steps': return steps(0);
    case 'earlier': return steps(step-1);
    case 'later': return steps(step+1);
    case 'settings': return settings();
    case 'test-sound': return testSound();
    case 'update': return checkForUpdate(el);
    case 'labels': case 'motion': state[action] = !state[action]; render(); return settings();
    case 'replay': return intro();
    case 'restart':
      modal('Reset progress?', `<p>This will erase your progress in <strong>The Forgotten Colony</strong> on this device. You can’t undo this. Your settings and other saves stay the same.</p>
        ${button('close','Keep my progress','primary wide') + button('reset','Reset and restart','wide danger')}`);
      return $('#content [data-do=close]').focus({preventScroll:true});
    case 'reset':
      sheet.close();
      game = new Mission({...fresh(),motion:state.motion,labels:state.labels,muted:state.muted,narration:state.narration});
      state = game.state;
      return start();
  }
});
document.addEventListener('submit', e => { e.preventDefault(); submit(); });
document.addEventListener('input', e => { if (e.target.id === 'answer') preview(); });
document.addEventListener('keydown',e => {
  if (sheet.open || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
  if (!e.target.closest('a, [data-do=sound]')) startAudio();
  if (!$('#opening').hidden) {
    const action = {Escape:'skip',ArrowLeft:'prev',ArrowRight:'advance'}[e.key];
    if (action) { e.preventDefault(); filmAction(action); }
  } else if (e.key === 'Escape') { arrive(); render(); }
  else if (e.target.id !== 'answer') {
    const fn = {m:map,n:notes,h:hint,i:kit}[e.key];
    if (fn) fn();
  }
});
start();
