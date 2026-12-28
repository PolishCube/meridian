import { reader } from '../shared/reader.js';
import {story, Mission, rooms, systems, roomBy, itemBy, clues, device, load, saveKey, add, fresh, matches, reading, trialNumber} from './mission.js';
import {roomGauges, numberDisplay} from './instruments.js';
import { startFilm, filmAction } from './film.js';
import { $, icon, art, still, thumbnail, showRoom } from '../shared/stage.js';
import { checkForUpdate } from '../shared/offline.js';
import {startAudio, setMuted, cue} from './audio.js';

let game = new Mission(load());
let state = game.state;
let selected, held, message, step = 0;
const sheet = $('#sheet');
const button = (action, label, cls='', key='') =>
  `<button class="${cls}" data-do="${action}" data-id="${key}">${label}</button>`;
const spotBy = id => game.room.hotspots.find(s => s.id === id);
const lead = () => game.next(selected,held);
const shortNames = {
  'linkage-plate':'Drawing', 'hatch-marker':'Counter', 'clamp-crank':'Crank', 'toolkit':'Toolkit',
  'blue-pump':'Pump','batch-log':'Screen','amber-meter':'Orange','key-case':'Key box','battery-rack':'Rack',
  'tray-schematic':'Trays','reserve-cells':'Batteries','burst-trace':'Pattern','receiver':'Radio','pulse-recorder':'Flashes',
  'manifest':'List','berth-selector':'Lockers','storage-map':'Map','tether-locker':'Rescue kit',
  'ignition-blueprint':'Left','recovery-winch':'Winch','reserve-meter':'Right',
  'lookout-lift':'Dock','galley-lift':'Dock','med-lift':'Dock','galley-lab':'Lab','knocks':'Signal','scope':'Telescope',
  'cards':'Cards','helm':'Controls','cabinet':'Cabinet','monitor':'Screen','med-exit':'Galley'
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
  if (r.id === 'docking-bay' && !game.found('multitool')) return say(story.opening);
  if (!game.crewReady) return say('Ask Mike in the Lookout to watch Lumen. Rae in the Galley can steer the ship.');
  if (r.id === 'galley' && game.helping('rae')) return say('I’m steering. I’ll keep us steady.', 'Rae');
  if (r.id === 'lookout' && game.helping('mike')) return say('I can see the light! It’s moving under the left wing.', 'Mike');
  if (r.id === 'med-bay' && game.found('inhaler')) return say('That empty clip is where we found Rae’s inhaler.');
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
  // The open hatch takes the place of the crank once the door is repaired.
  const {x,y,width,height} = game.done() && s.solvedBounds ? s.solvedBounds : s;
  const cls = [suggested?'gold':'', selected===s?'active':'', done?'done':'', locked?'locked':'',x>670?'edge':''].join(' ');
  return `<button class="mark ${cls}" style="left:${(x+width/2)/8}%;top:${(y+height/2)/4.4}%;width:${width/8}%;height:${height/4.4}%"
    data-do="spot" data-id="${s.id}" aria-label="${title}${locked?', locked':''}" title="${title}">
    <span>${icon(symbol)}<small>${locked && s.kind==='exit' ? '' : name}</small></span></button>`;
}

function render() {
  const r = game.room, next = lead();
  document.body.classList.toggle('still',!state.motion);
  $('#progress').innerHTML = `<div>Systems <b>${state.solved.length} / 6</b></div><div class="segments">${systems.map(x =>
    `<span class="${game.done(x)?'online':r===x?'current':''}"></span>`).join('')}</div>`;
  $('#deck').textContent = r.puzzle ? 'DECK 0' + (rooms.indexOf(r)+1) : 'CREW';
  $('#room').textContent = r.title;
  $('#scene').classList.toggle('minimal',!state.labels);
  const solved = r.puzzle && game.done() ? trialNumber(r.puzzle.solution) : null;
  $('#gauges').innerHTML = roomGauges(r.id, solved);
  showRoom(r, game.stage(), r.hotspots.map(s => marker(s,next)).join(''));
  const speaker = message.speaker;
  const face = speaker.toLowerCase();
  $('#radio').innerHTML = `${art(face)}<div><b>${speaker}</b><small>${{Mike:'Spotter',Rae:'Pilot',Pip:'Maintenance drone'}[speaker]}</small><p>${message.text}</p></div>`;
  $('#count').textContent = game.inventory.length;
  $('[data-do=kit]').classList.toggle('chosen',!!held);
  const selectedInfo = selected && !held;
  const kind = held ? 'In hand' : !selected ? (game.done()?'Puzzle solved':'Your goal') :
    ({exit:'Door locked',pickup:game.found(selected.itemId)?'Collected':game.locked(selected)?'Locked':'Found item',
      character:'Crew',detail:'Clue',device:game.done()?'Puzzle solved':'Puzzle'})[selected.kind];
  const title = held ? itemBy(held).name : selectedInfo ? selected.title : game.objective();
  let text = selected ? game.describe(selected) : r.briefing;
  if (held) text = 'Tap the person or object you want to use this with. Or put it away for later.';
  else if (selected?.kind === 'character') text = selected.id === 'mike'
    ? 'Mike puts on his headset and points the telescope at the light.'
    : game.used('rae') ? 'Rae clips the inhaler to her belt. The steering lights turn green.' : 'Rae shows you the empty clip on her belt. There’s a star on it.';
  else if (selected?.kind === 'device' && !game.crewReady) text = 'Mike needs to watch Lumen and Rae needs to steer before you can start the winch.';
  else if (!selected && (game.done() || !r.puzzle || game.complete)) text = next.guide;
  const showGuide = next.guide && next.guide !== text && next.guide !== message.text && !held && !['answer','take','finale'].includes(next.action);
  const details = clues(r);
  const measuring = r.puzzle && selectedInfo && ['detail','device'].includes(selected.kind);
  const gaugeLabel = measuring && (device(r).afterText || device(r).description);
  $('#panel').innerHTML = `<div class="leadHead"><div><small class="eyebrow">${kind}</small><h2>${title}</h2></div>
    ${selected || held ? '<button data-do="dismiss" aria-label="Back to room">'+icon('close')+'</button>' : ''}</div>
    <p id="description">${text}</p>
    ${measuring ? `<div id="instrument" role="img" aria-label="${gaugeLabel}">${numberDisplay(r,solved)}</div>` : ''}
    ${next.action === 'answer' ? answerPanel(r) :
      (selected?.kind === 'device' && game.done() ? `<div class="solved">${icon('check')} Correct <strong>${r.puzzle.solution}</strong></div>` : '') +
      (showGuide ? `<p class="guide">${next.guide}</p>` : '') +
      button('next',next.label + icon('arrow'),'primary wide')}
    ${held && next.action !== 'away' ? button('away','Put away','wide secondary') : ''}
    ${r.puzzle && (game.done() || next.action === 'answer') ? button('steps','Show me the steps','wide secondary') : ''}
    ${!selected && !held && !game.done() ? `<div class="clues"><small>Clues · ${details.filter(s=>game.seen(s.id)).length}/${details.length}</small>
       ${details.map(s=>button('spot', (game.seen(s.id)?icon('check'):'') + s.title,'',s.id)).join('')}</div>` : ''}`;
  if ($('#answer')) {
    $('#answer').value = state.drafts[r.id] || '';
    preview();
  }
  if (next.action === 'answer') {
    reader.room(text, r.puzzle.question);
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
  if ((!selected && !held) || (game.done() && selected?.kind === 'device')) viewport.scrollTop = 0;
  if ($('#answer')) keepNumbersVisible();
  else if ((selected || held) && viewport.scrollHeight > viewport.clientHeight) {
    const cutoff = viewport.getBoundingClientRect().bottom - 10;
    const bottom = $('#panel .primary').getBoundingClientRect().bottom;
    if (bottom > cutoff) viewport.scrollTop += Math.max(bottom - cutoff, $('.location').getBoundingClientRect().height - viewport.scrollTop);
  }
  persist();
}

// Browsers can centre the field when it gains focus. Keep the diagram and action
// together, prioritising the diagram and input if the keyboard leaves little room.
function keepNumbersVisible() {
  if (!$('#answer') || sheet.open) return;
  const viewport = $('#adventure');
  const bounds = viewport.getBoundingClientRect();
  const top = $('#instrument').getBoundingClientRect().top - bounds.top - 4;
  const bottom = $('#solve .primary').getBoundingClientRect().bottom - bounds.bottom + 5;
  viewport.scrollTop += Math.min(top,Math.max(0,bottom));
}

function answerPanel(r) {
  return `<form id="solve"><label for="answer">${r.puzzle.question}</label>
    <div class="stepper"><button type="button" aria-label="Take away 1" data-do="minus">−</button>
    <div><input id="answer" type="text" inputmode="numeric" enterkeyhint="done" maxlength="48" autocomplete="off" placeholder="?" aria-describedby="units description">
    <span id="units">${r.puzzle.units}</span></div>
    <button type="button" aria-label="Add 1" data-do="plus">+</button></div>
    <div id="reading" aria-live="polite"></div>
    <button type="submit" class="primary wide">${r.puzzle.actionLabel} ${icon('arrow')}</button></form>`;
}
function preview() {
  const input = $('#answer'), output = $('#reading');
  const n = trialNumber(input.value);
  $('#instrument').innerHTML = numberDisplay(game.room,n);
  output.className = '';
  output.textContent = n !== null ? reading(game.room.id,n) : input.value.trim() ?
    'Use a whole number from 0 to 9999.' :
    game.room.puzzle.workbench[0].equation.replace(/(\d)x/g,'$1 × ?').replaceAll('x','?');
  state.drafts[state.room] = input.value;
  requestAnimationFrame(keepNumbersVisible);
  persist();
}
function submit() {
  if (!game.ready || selected !== device(game.room)) return;
  const r = game.room, p = r.puzzle;
  const input = $('#answer');
  if (!matches(input.value, p.solution)) {
    cue('retry');
    preview();
    $('#reading').className = 'error';
    $('#reading').textContent = !input.value.trim() ? 'Type a number or tap + to start.' :
      'Try again. ' + $('#reading').textContent;
    reader.feedback($('#reading').textContent);
    input.select();
    return;
  }
  input.blur();
  cue('restored');
  add(state.solved,r.id);
  say(p.companionReaction,p.reactionSpeaker);
  render();
  if (game.complete) finale();
  window.scrollTo(0,0);
}
function travel(id) {
  if (!game.open(roomBy(id))) return;
  if (id !== state.room) cue('door');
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
    if (game.complete) text = s.id === 'mike' ? 'Lumen taps twice. That’s how we say goodnight.' : 'Pull up a chair! I’m feeling lucky this time.';
    else if (s.id === 'rae' && !game.used('rae')) {
      if (game.found('inhaler')) text = 'You found my inhaler! My brother painted that little star for me.';
      else if (game.helping('mike')) text = 'Mike’s safe? Thank you! Can you get my blue inhaler? It’s in the cabinet in Med Bay.';
    }
    if (!game.complete && s.id==='mike' && game.used('rae')) text = 'Thanks for getting me out! Rae is steering. I’ll watch that little light.';
    say(text,s.title);
  } else if (s.kind === 'device' && game.ready) say('Type a number or use + and −. You can try as many times as you like.');
  else if (s.kind === 'pickup' && !game.found(s.itemId) && !game.locked(s)) say('Choose Take to put it in your kit.');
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
  modal('Deck map', `<div class="controls"><p>Choose an open room.</p>${button('restart','Reset progress','danger')}</div>
    <div class="map">${rooms.map(r =>
    `<button data-do="travel" data-id="${r.id}" ${!game.open(r)?'disabled':''} class="${game.room===r?'here':''}">
    ${thumbnail(r,game.stage(r))}<div><small>${r===game.room?'You are here':game.done(r)?'Solved':!game.open(r)?'Locked':r.puzzle?'Open':'Crew'}</small>
    <strong>${r.title}</strong><span>${game.open(r)?game.objective(r):'Finish '+roomBy(r.requiredRooms[0]).title+' first.'}</span></div></button>`).join('')}</div>`);
}
function kit() {
  modal('Your kit', game.inventory.length ? `<p>Select an item, then tap the person or object that needs it.</p>${game.inventory.map(i=>
    button('hold',`${art(i.icon)}<div><strong>${i.name}</strong><p>${i.description}</p></div>`,'item wide',i.id)).join('')}` :
    '<p>Your kit is empty. Look for the red tool in the Docking Bay.</p>');
}
function notes() {
  const entries = [['Pip’s first message',story.opening]];
  for (const r of rooms) {
    for (const s of r.hotspots.filter(s => game.seen(s.id) && s.kind !== 'exit' && s.kind !== 'device'))
      entries.push([r.title + ' · ' + s.title, game.describe(s,r)]);
    if (game.done(r)) entries.push([r.title + ' · ' + r.puzzle.solution,r.puzzle.resolution]);
  }
  if (game.complete) entries.push(['The flight record',story.finale]);
  modal('Notebook',`${button('replay',icon('play')+' Replay opening','wide')}<article><small>Next step</small><p>${lead().guide || lead().label}</p></article>
    ${entries.reverse().map(([name,text])=>`<article><strong>${name}</strong><p>${text}</p></article>`).join('')}`, lead().guide || lead().label);
}
function objects() {
  modal(game.room.title,game.room.hotspots.map(s=>button('spot',
    icon(game.locked(s)?'lock':s.kind==='exit'?'arrow':s.kind==='character'?'talk':game.seen(s.id)?'check':'search') +
    (s.kind==='exit'?'Go to '+roomBy(s.targetRoomId).title:s.title),'wide object',s.id)).join(''));
}
function diagram(frame) {
  const tiles = g => [
    g.unknowns && (g.unknowns === 1 ? 'one x tile' : g.unknowns+' x tiles'),
    g.counters && (g.counters === 1 ? 'one dot' : g.counters+' dots')
  ].filter(Boolean).join(' and ');
  const side = (label,groups) => `<div><strong>${label}</strong>${groups.map(g =>
    `<div class="group"><span>${g.label}</span><div class="tiles" role="img" aria-label="${tiles(g)}">${'<b>x</b>'.repeat(g.unknowns)}${'<i></i>'.repeat(g.counters)}</div></div>`).join('')}</div>`;
  return `<div class="diagram">${side(frame.leftLabel,frame.left)}${side(frame.rightLabel,frame.right)}</div>`;
}
function steps(index) {
  step = index;
  const frames = game.room.puzzle.workbench;
  const frame = frames[index];
  modal('Pip’s sketchbook',`<small>Step ${index+1} of ${frames.length}</small><h2 class="equation">${frame.equation}</h2>
    ${diagram(frame)}
    <p>${frame.caption}</p><p>Each dot counts as 1. Each x stands for the same missing number.</p>
    <div class="controls">${index ? button('earlier','Back') : ''}${index<frames.length-1 ? button('later','Next step '+icon('arrow'),'primary') : button('close','Back to room','primary')}</div>`, frame.equation, frame.caption);
}
function hint() {
  cue('inspect');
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
  status.textContent = 'Listen for a chime. If you hear nothing, check your volume and headphones.';
  const played = await cue('restored');
  if (!played && !state.muted && !document.hidden) {
    status.textContent = 'Sound didn’t start. Tap Test sound to try again.';
  }
}
function settings() {
  modal('Game settings', `${button('replay',icon('play')+' Replay opening','wide')}
    ${button('restart','Reset progress','wide danger')}
    <div class="soundControls">${button('sound','')}${button('test-sound',icon('play')+' Test sound')}</div>
    <p id="soundStatus" role="status"></p>
    ${button('motion',state.motion?'Pause motion':'Turn on motion','wide')}
    ${button('labels',state.labels?'Hide object names':'Show object names','wide')}
    <article><strong>Need a hint?</strong><p>Choose Ask Pip for a clue. Choose Show me the steps to see the puzzle in pictures.</p>
    ${button('update','Refresh game files','wide')}</article>
    <article><strong>Play on your iPhone or iPad</strong><p>In Safari, tap Share, then Add to Home Screen. Turn on Open as Web App and tap Add.</p>
    <p>This browser or app saves your progress on this device.</p></article>`);
  soundControls();
}
function finale(index = -1) {
  if (!game.complete) return;
  const review = systems.filter(r => game.done(r)).flatMap(({puzzle}) =>
    (puzzle.workbench || []).filter(frame => frame.review).map(frame => ({puzzle,frame})));
  // Keep short calculations together when the captain’s words wrap on a phone.
  const maths = text => text.replace(/\b(?:\d+|x)(?: [+=−÷] (?:\d+|x))+\b/g,'<strong class="calculation">$&</strong>');
  const captain = line => `<div class="captain">${art('vega')}<div><b>Captain Vega</b>
    ${index >= 0 ? `<small>${index+1} of ${review.length}</small>` : ''}<p>${maths(line)}</p></div></div>`;
  if (index < 0) {
    modal('Lumen is home',`<div class="ending">${still('rescue')}<small>Everyone is safe</small>
      ${story.finale.split('\n\n').map(line => `<p>${line}</p>`).join('')}</div>
      ${captain(story.reviewIntro)}
      <div class="controls">${button('review','See how you used algebra '+icon('arrow'),'primary',0)}</div>`,
      story.finale, {text:story.reviewIntro, speaker:'Captain Vega'});
  } else {
    const {puzzle,frame} = review[index];
    const equation = frame === puzzle.workbench.at(-1) ? puzzle.solution : frame.equation;
    const next = index === review.length-1
      ? button('close','Back aboard the Meridian','primary')
      : button('review',(frame.review.action || 'Next repair')+icon('arrow'),'primary',index+1);
    modal(puzzle.name,`<div class="review">
      ${captain(frame.review.dialogue)}
      <h2 class="equation">${equation}</h2>${diagram(frame)}
      <p>${maths(frame.review.explanation)}</p>
      <div class="controls">${button('review','Back','',index-1)}${next}</div></div>`,
      {text:frame.review.dialogue, speaker:'Captain Vega'}, frame.review.explanation);
  }
  $('#sheetTitle').focus({preventScroll:true});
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
  if (!$('#opening').hidden) {
    cue('inspect');
    return filmAction(action);
  }
  switch (action) {
    case 'close': return sheet.close();
    case 'spot': sheet.close(); return inspect(spotBy(id));
    case 'travel': sheet.close(); return travel(id);
    case 'next': return follow();
    case 'dismiss': case 'away': arrive(); return render();
    case 'plus': case 'minus': {
      cue('inspect');
      const input = $('#answer');
      input.value = Math.max(0, Math.min(9999,(trialNumber(input.value) ?? 0)+(action==='plus'?1:-1)));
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
    case 'objects': return objects();
    case 'hint': return hint();
    case 'steps': return steps(0);
    case 'earlier': return steps(step-1);
    case 'later': return steps(step+1);
    case 'review': return finale(Number(id));
    case 'settings': return settings();
    case 'test-sound': return testSound();
    case 'update': return checkForUpdate(el);
    case 'labels': case 'motion': state[action] = !state[action]; render(); return settings();
    case 'replay': return intro();
    case 'restart':
      modal('Reset progress?', `<p>This will erase your progress in <strong>The Last Light</strong> here. You can’t undo this. Your settings and other games will stay the same.</p>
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
document.addEventListener('focusin', e => { if (e.target.id === 'answer') requestAnimationFrame(keepNumbersVisible); });
window.addEventListener('resize', () => {
  if ($('#answer') && !sheet.open) {
    $('#adventure').scrollTop = 0;
    keepNumbersVisible();
  }
});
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
