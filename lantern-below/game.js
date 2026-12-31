import { $, art, icon, still, showRoom } from '../shared/stage.js';
import { createFilm } from '../shared/film.js';
import { cue, setMuted, startAudio } from '../shared/audio.js';
import { reader } from '../shared/reader.js';
import { checkForUpdate } from '../shared/offline.js';
import { meta, shots, rooms, ending } from './story.js';
import { saveKey, load, fresh, byId, open, correct } from './mission.js';

const esc = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const button = (action, label, id = '', cls = 'wide') =>
  `<button type="button" data-do="${action}" data-id="${esc(id)}" class="${cls}">${label}</button>`;
const film = createFilm(shots, esc(meta.title), 'Enter the lantern room');
const sheet = $('#sheet');
let state = load();
const room = () => byId(state.room);
const done = r => state.solved.includes(r.id);
const image = r => done(r) && r.after ? r.after : r.id;
const add = (key, id) => { if (!state[key].includes(id)) state[key].push(id); };

// Twelve small lights in three separated groups. The whole pattern stays readable
// after playback and is visible immediately when motion is off.
function pattern(reply = false) {
  const group = '<span><i></i><i></i><i></i><i></i></span>';
  return '<div class="pattern' + (reply ? ' reply' : '') + '" role="img" aria-label="Three groups of four ' +
    (reply ? 'flashes' : 'taps') + '">' + group.repeat(3) + '</div>';
}

function signal(host, reply = false) {
  const pulse = $('#pulse');
  pulse.getAnimations().forEach(animation => animation.cancel());
  pulse.classList.toggle('reply',reply);
  const dots = host.querySelectorAll('.pattern i');
  for (const dot of dots) dot.getAnimations().forEach(animation => animation.cancel());
  if (!state.motion) return;
  dots.forEach((dot, i) => {
    const delay = i * 450 + Math.floor(i / 4) * 550;
    dot.animate([{opacity:.15, transform:'scale(.7)'}, {opacity:1, transform:'scale(1.25)'}, {opacity:1}],
      {duration:360, delay, fill:'backwards'});
    if (host === $('#panel')) {
      pulse.animate([{opacity:0, transform:'scale(.45)'}, {opacity:.8, offset:.35}, {opacity:0, transform:'scale(1.25)'}],
        {duration:430, delay});
    }
  });
}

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
  return [['device', r.device, r.at, done(r)], ['clue', r.clue[0], r.clue[2], state.seen.includes(r.id)]];
}

function guide(r) {
  return done(r) ? ['ending', 'Look closer'] : ['device', 'Set the lantern'];
}

function render() {
  const r = room(), [action, label, target] = guide(r);
  document.body.classList.toggle('still', !state.motion);
  $('#adventure').classList.remove('working');
  $('#deck').textContent = '30 M';
  $('#room').textContent = r.title;
  $('#progress').innerHTML = `Solved <b>${state.solved.length} / ${rooms.length}</b><div class="segments">` +
    rooms.map(s => `<span class="${done(s) ? 'online' : s === r ? 'current' : ''}"></span>`).join('') + '</div>';
  $('#scene').classList.toggle('minimal', !state.labels);
  const markers = objects(r).map(([id, name, [x,y,w,h], checked]) =>
    `<button class="mark ${action === id ? 'gold' : ''} ${checked ? 'done' : ''}" data-do="${id}" aria-label="${esc(name)}"
      style="left:${x/8}%;top:${y/4.4}%;width:${w/8}%;height:${h/4.4}%">
      <span>${icon(checked ? 'check' : 'search')}<small>${esc(name)}</small></span></button>`).join('');
  // Resolve the authored image here, bypassing legacy stage names tied to other games.
  showRoom({id:image(r), title:r.title}, done(r) ? 'solved' : 'visit', markers);
  const line = done(r) ? r.result : r.line;
  $('#radio').innerHTML = art(r.speaker.toLowerCase()) + `<div><b>${esc(r.speaker)}</b><p>${esc(line)}</p></div>`;
  const goal = done(r) ? 'Signal sent' : r.goal;
  $('#panel').innerHTML = `<div class="leadHead"><div><small>${esc(meta.topic)}</small><h2>${esc(goal)}</h2></div></div>` +
    pattern(done(r)) + (done(r) ? '<p class="sum">3 × 4 = 12 flashes</p>' : '<p>One flash for each tap.</p>') +
    button('next', esc(label) + icon('arrow'), target, 'wide primary') +
    (done(r) ? button('device', 'Practise this puzzle', '', 'wide secondary') : '');
  signal($('#panel'), done(r));
  $('#adventure').scrollTop = 0;
  save();
  reader.room({text:line, speaker:r.speaker}, label);
}

function puzzle(r) {
  const p = r.puzzle;
  $('#adventure').classList.add('working');
  const controls = `<form id="solve"><label for="answer">Number of flashes</label><div class="stepper"><div>
       <input id="answer" type="text" maxlength="4" inputmode="numeric" autocomplete="off" aria-describedby="feedback"></div></div>
       <button class="wide primary" type="submit">${esc(r.action)}</button></form>`;
  $('#panel').innerHTML = `<div class="leadHead"><h2>${esc(r.device)}</h2>${button('back','Back','','')}</div>
    <p>${esc(p.question)}</p>${pattern()}${controls}<p role="status" id="feedback"></p>`;
  signal($('#panel'));
  $('#panel').scrollIntoView({block:'nearest'});
  reader.room(p.question, ...(p.choices || []));
}

function submit(value) {
  const r = room();
  if (!correct(r.puzzle, value)) {
    cue('retry');
    const text = r.puzzle.feedback || 'Try again. Ask Pip for a hint.';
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
    case 'device':
      sheet.close();
      return puzzle(r);
    case 'clue':
      add('seen',r.id); save();
      $('#markers [data-do=clue]').classList.add('done');
      cue('inspect');
      dialog(r.clue[0],'<p>' + esc(r.clue[1]) + '</p>' + pattern() +
        (state.motion ? button('repeat','Watch again') : ''),r.clue[1]);
      return signal($('#content'));
    case 'repeat': return signal($('#content'));
    case 'hint': {
      const i = Number(id || 0), hints = r.puzzle.hints, text = hints[i];
      return dialog('Ask Pip','<div class="tip">' + art('pip') + '<p>' + esc(text) + '</p></div>' +
        (i + 1 < hints.length ? button('hint','Another hint',i+1) : ''),{speaker:'Pip',text});
    }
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
