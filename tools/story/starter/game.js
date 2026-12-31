import { $, art, icon, still, showRoom } from '../shared/stage.js';
import { createFilm } from '../shared/film.js';
import { cue, setMuted, startAudio } from '../shared/audio.js';
import { reader } from '../shared/reader.js';
import { checkForUpdate } from '../shared/offline.js';
import { meta, shots, rooms, ending } from './story.js';
import { saveKey, load, fresh, byId, open, nextRoom, correct, guidance } from './mission.js';

const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const button = (action, label, id = '', cls = 'wide') =>
  `<button type="button" data-do="${action}" data-id="${esc(id)}" class="${cls}">${label}</button>`;
const film = createFilm(shots, esc(meta.title), 'Start mission');
const sheet = $('#sheet');
let state = load(), caseOpen = false;
const room = () => byId(state.room);
const done = r => state.solved.includes(r.id);
const carried = () => rooms.filter(r => state.found.includes(r.id) && !state.used.includes(r.id));
const image = r => done(r) && r.after ? r.after : r.id;
const add = (key, id) => { if (!state[key].includes(id)) state[key].push(id); };

function save() {
  try { localStorage.setItem(saveKey, JSON.stringify(state)); $('#warning').hidden = true; }
  catch { $('#warning').hidden = false; }
}

function dialog(title, html, ...speech) {
  $('#sheetTitle').textContent = title;
  $('#content').innerHTML = html;
  if (!sheet.open) sheet.showModal();
  $('#content').scrollTop = 0;
  $('#sheetTitle').focus({preventScroll:true});
  reader.dialog(...speech);
}

function objects(r) {
  const spots = [['device', r.device, r.at, done(r)], ['clue', r.clue[0], r.clue[2], state.seen.includes(r.id)]];
  if (r.tool && !state.found.includes(r.id)) spots.push(['case', 'Case', r.tool.at, false]);
  return spots;
}

function guide(r) {
  const labels = guidance(r);
  if (done(r)) {
    const next = nextRoom(state);
    return next ? ['travel', guidance(next).travel, next.id] : ['ending', labels.ending];
  }
  if (r.tool && !state.found.includes(r.id)) return caseOpen
    ? ['take', labels.take] : ['case', labels.case];
  if (r.tool && !state.used.includes(r.id)) return ['device', labels.fit];
  return ['device', labels.check];
}

function render(showCase = false) {
  caseOpen = showCase;
  const r = room(), [action, label, target] = guide(r);
  document.body.classList.toggle('still', !state.motion);
  $('#adventure').classList.remove('working');
  $('#deck').textContent = 'SITE ' + String(rooms.indexOf(r) + 1).padStart(2,'0');
  $('#room').textContent = r.title;
  $('#count').textContent = carried().length;
  $('#progress').innerHTML = `Solved <b>${state.solved.length} / ${rooms.length}</b><div class="segments">` +
    rooms.map(s => `<span class="${done(s) ? 'online' : s === r ? 'current' : ''}"></span>`).join('') + '</div>';
  $('#scene').classList.toggle('minimal', !state.labels);
  const markers = objects(r).map(([id, name, [x,y,w,h], checked]) =>
    `<button class="mark ${action === id ? 'gold' : ''} ${checked ? 'done' : ''}" data-do="${id}" aria-label="${esc(name)}"
      style="left:${x/8}%;top:${y/4.4}%;width:${w/8}%;height:${h/4.4}%">
      <span>${icon(checked ? 'check' : id === 'case' ? 'kit' : 'search')}<small>${esc(name)}</small></span></button>`).join('');
  // Resolve the authored image here, bypassing legacy stage names tied to other games.
  showRoom({id:image(r), title:r.title}, done(r) ? 'solved' : 'visit', markers);
  const line = done(r) ? r.result : r.line;
  $('#radio').innerHTML = art(r.speaker.toLowerCase()) + `<div><b>${esc(r.speaker)}</b><p>${esc(line)}</p></div>`;
  const goal = done(r) ? 'Complete' : caseOpen ? r.tool.name : r.goal;
  $('#panel').innerHTML = `<div class="leadHead"><div><small>${esc(meta.topic)}</small><h2>${esc(goal)}</h2></div></div>` +
    (caseOpen ? art(r.tool.icon) : '') + button('next', esc(label) + icon('arrow'), target, 'wide primary') +
    (done(r) ? button('device', 'Practise this puzzle', '', 'wide secondary') : '');
  $('#adventure').scrollTop = 0;
  save();
  reader.room({text:line, speaker:r.speaker}, label);
}

function puzzle(r) {
  const p = r.puzzle;
  $('#adventure').classList.add('working');
  const controls = p.choices
    ? p.choices.map((choice, i) => button('answer',esc(choice),i,'wide choice')).join('')
    : `<form id="solve"><label for="answer">Your answer</label><div class="stepper"><div>
       <input id="answer" type="text" maxlength="48" inputmode="decimal" autocomplete="off"></div></div>
       <button class="wide primary" type="submit">${esc(r.action)}</button></form>`;
  $('#panel').innerHTML = `<div class="leadHead"><h2>${esc(r.device)}</h2>${button('back','Back','','')}</div>
    <p>${esc(p.question)}</p>${controls}<p role="status" id="feedback"></p>`;
  $('#panel').scrollIntoView({block:'nearest'});
  reader.room(p.question, ...(p.choices || []));
}

function submit(value) {
  const r = room();
  if (!correct(r.puzzle, value)) {
    cue('retry');
    const text = guidance(r).retry;
    $('#feedback').className = 'error';
    $('#feedback').textContent = text;
    reader.feedback(text);
    return;
  }
  cue('restored');
  add('solved',r.id);
  render();
  $('#panel [data-do=next]').focus({preventScroll:true});
}

function settings() {
  const toggle = (id, title) => button(id, title + (state[id] ? ' · On' : ' · Off'));
  dialog('Settings', button('sound',state.muted ? 'Unmute sound' : 'Mute sound') + '<p id="soundStatus"></p>' +
    toggle('motion','Motion') + toggle('labels','Object names') + button('replay','Replay intro') +
    button('update','Refresh game files') + button('restart','Reset progress','','wide danger'));
  reader.settings(state, save);
}

function syncSound() {
  setMuted(state.muted);
  reader.settings(state, save);
  $('[data-do=sound]').innerHTML = icon(state.muted ? 'mute' : 'volume');
  $('[data-do=sound]').setAttribute('aria-label',state.muted ? 'Unmute sound' : 'Mute sound');
}

function start() {
  syncSound();
  if (!state.intro) return film.startFilm(state.motion, () => { state.intro = true; render(); });
  $('main').hidden = false;
  render();
}

function act(action, id, el) {
  const r = room();
  if (action === 'sound') {
    state.muted = !state.muted;
    syncSound();
    if (!state.muted) startAudio();
    save();
    if (sheet.open) settings();
    return;
  }
  if (!$('#opening').hidden) return film.filmAction(action);
  switch (action) {
    case 'next': return act(guide(r)[0],id);
    case 'back': return render();
    case 'close': return sheet.close();
    case 'objects':
      return dialog(r.title,objects(r).map(([key,name]) => button(key,esc(name))).join(''));
    case 'case':
      sheet.close(); cue('inspect'); return render(true);
    case 'take':
      sheet.close(); add('found',r.id); cue('tool'); return render();
    case 'device':
      sheet.close();
      if (r.tool && !state.used.includes(r.id)) {
        if (!state.found.includes(r.id)) return act('case');
        add('used',r.id); cue('tool'); return render();
      }
      return puzzle(r);
    case 'answer': return submit(r.puzzle.choices[id]);
    case 'clue':
      add('seen',r.id); save();
      $('#markers [data-do=clue]').classList.add('done');
      return dialog(r.clue[0],'<p>' + esc(r.clue[1]) + '</p>',r.clue[1]);
    case 'hint': {
      const i = Number(id || 0), hints = r.puzzle.hints, text = hints[i];
      return dialog('Ask Pip','<div class="tip">' + art('pip') + '<p>' + esc(text) + '</p></div>' +
        (i + 1 < hints.length ? button('hint','Another hint',i+1) : ''),{speaker:'Pip',text});
    }
    case 'kit':
      return dialog('Kit',carried().map(s => button(s === r ? 'device' : 'travel',
        art(s.tool.icon) + (s === r ? 'Fit ' + esc(s.tool.name) : 'Go to ' + esc(s.title)),s.id,'item wide')).join('') ||
        '<p>No tools in your kit.</p>');
    case 'map':
      return dialog('Map','<div class="map">' + rooms.map(s =>
        `<button data-do="travel" data-id="${s.id}" ${open(s,state) ? '' : 'disabled'}>
          ${still(image(s))}<strong>${esc(s.title)}</strong><small>${done(s) ? 'Solved' : open(s,state) ? 'Open' : 'Locked'}</small></button>`
      ).join('') + '</div>');
    case 'travel':
      if (!byId(id) || !open(byId(id),state)) return;
      sheet.close(); state.room = id; cue('travel'); return render();
    case 'notes':
      return dialog('Notebook',rooms.filter(s => state.seen.includes(s.id) || done(s)).map(s =>
        `<article><b>${esc(s.title)}</b>${state.seen.includes(s.id) ? '<p>' + esc(s.clue[1]) + '</p>' : ''}
          ${done(s) ? '<p>' + esc(s.result) + '</p>' : ''}</article>`).join('') || '<p>Look for clues to fill your notebook.</p>');
    case 'ending':
      return dialog(ending.title,'<div class="ending">' + still(ending.art) + '<b>' + esc(ending.speaker) +
        '</b><p>' + esc(ending.line) + '</p></div>',{speaker:ending.speaker,text:ending.line});
    case 'settings': return settings();
    case 'motion': case 'labels':
      state[action] = !state[action]; render(); return settings();
    case 'update': return checkForUpdate(el);
    case 'replay': sheet.close(); return film.startFilm(state.motion, () => render());
    case 'restart':
      return dialog('Reset progress?', '<p>Erase progress for this story on this device? Settings are kept.</p>' +
        button('close','Keep playing') + button('reset','Reset this story','','wide danger'));
    case 'reset':
      sheet.close();
      const {labels,motion,muted,narration} = state;
      state = {...fresh(),labels,motion,muted,narration};
      save(); return start();
  }
}

document.addEventListener('click', event => {
  const el = event.target.closest('button[data-do]');
  if (!el || el.disabled) return;
  startAudio();
  act(el.dataset.do,el.dataset.id,el);
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'solve') return;
  event.preventDefault();
  submit($('#answer').value);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || sheet.open) return;
  if (!$('#opening').hidden) film.filmAction('skip');
  else render();
});
start();
