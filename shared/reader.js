import { recordings } from './recordings.js';

// Keep the spoken version separate from the notation in the diagrams.
export function spokenText(text) {
  const operators = {'+':'plus', '−':'minus', '×':'times', '÷':'divided by',
    '<':'is less than', '>':'is greater than', '≤':'is less than or equal to', '≥':'is greater than or equal to',
    '=':'equals', '≠':'does not equal', '≈':'is about', 'π':'pi', '→':', so', '·':'.', '•':'.'};
  return text
    .replace(/(\d+(?:\.\d+)?) cm(²?)(?=\s|[.,?!)]|$)/g, (_,n,power) =>
      n + (power ? ' square ' : ' ') + 'centimetre' + (n === '1' ? '' : 's'))
    .replace(/([\dr])²/g,'$1 squared')
    .replace(/π (c?m)(²?)(?=\s|[.,?!)]|$)/g, (_,unit,power) =>
      'π ' + (power ? 'square ' : '') + (unit === 'm' ? 'metres' : 'centimetres'))
    .replace(/(metre|litre|pi) \((?:1 m[²³]?|1 L|π)\)/g,'$1')
    .replace(/(\d+(?:\.\d+)?) (m[²³]?|L)(?=\s|[.,?!)]|$)/g, (_,n,unit) => {
      const name = {m:'metre','m²':'square metre','m³':'cubic metre',L:'litre'}[unit];
      return n + ' ' + name + (n === '1' ? '' : 's');
    })
    .replace(/\(m([²³]?)\)/g, (_,power) => ({'':'metres','²':'square metres','³':'cubic metres'})[power])
    .replace(/(\d)([xyAB])\b/g,'$1 times $2')
    .replace(/=\s*\?/g,'equals the missing number')
    .replace(/^(\d?[AB])\s{2,}/gm,'Row $1. ')
    .replace(/≠ means/g,'The not equal sign means')
    .replace(/[+−×÷=≠≈π→·•<>≤≥]/g, symbol => ' ' + operators[symbol] + ' ')
    .replace(/\b([xy])\b/g, letter => letter === 'x' ? 'ex' : 'why')
    .replace(/\s+([.,?!])/g,'$1').replace(/\s+/g,' ').trim();
}

const $ = selector => document.querySelector(selector);
const opening = $('#opening'), main = $('main'), sheet = $('#sheet');
const synth = window.speechSynthesis;
const canSpeak = !!(synth?.speak && window.SpeechSynthesisUtterance);
// Reuse the same media element so one tap can unlock the whole scene on iOS.
const player = window.Audio && new Audio();
const supported = canSpeak || !!player;
let auto = true, muted = false, active, timer;
let localOnly = false;
const pages = new Map();
const view = () => sheet.open ? sheet : opening.hidden ? main : opening;

// Recheck on each line. The list often fills in during the opening recording.
function chooseVoice(speaker) {
  const offline = localOnly || !navigator.onLine;
  const cast = (synth.getVoices?.() || []).filter(v =>
    /^en($|[-_])/i.test(v.lang) && (!offline || v.localService));
  const enhanced = /Natural|Neural|Premium|Enhanced|Google UK English (?:Fe)?Male/i;
  const quality = v => (enhanced.test(v.name) ? 12 : 0)
    + (v.localService ? 5 : 0) + (/^en[-_]AU$/i.test(v.lang) ? 2 : 0) + (v.default ? 1 : 0);
  cast.sort((a,b) => quality(b) - quality(a));
  const local = cast.filter(v => v.localService);
  const installed = local.length ? local : cast;
  const match = (list, pattern) => list.find(v => pattern.test(v.name));
  if (speaker !== 'Pip' && speaker !== 'Mike') {
    const female = /\b(Female|Aria|Ava|Emma|Jenny|Sonia|Libby|Olivia|Natasha|Freya|Michelle|Samantha|Zoe|Allison|Karen|Serena|Moira|Catherine|Zira)\b/i;
    const natural = cast.filter(v => enhanced.test(v.name) && female.test(v.name));
    const role = {Tess:1, Nia:2, 'Captain Vega':3, Lumen:4}[speaker] || 0;
    const preferred = speaker === 'Tess' ? /Zira|Serena|Moira/i : /Catherine|Karen|Samantha/i;
    return natural[role] || natural[0] || match(installed, preferred) || match(installed, female) || installed[0];
  }
  const male = /\b(Male|Lee|Daniel|Oliver|Alex|Tom|Aaron|Evan|Nathan|Jamie|Ryan|Guy|Andrew|Brian|Christopher|William|Mitchell|Eric|Steffan)\b/i;
  const natural = cast.filter(v => enhanced.test(v.name) && male.test(v.name));
  if (natural.length) return natural[speaker === 'Mike' ? 1 : 0] || natural[0];
  const fallback = speaker === 'Mike' ? /Mark/i : /James/i;
  return match(installed, male) || match(installed, fallback) || installed[0];
}

function pageError() {
  if (view() === main) return $('#reading.error, #feedback.error')?.textContent;
  if (view() === sheet) return $('.myLight p')?.textContent;
}

function listenButton(before) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'listen';
  button.innerHTML = '<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4"/><rect x="5" y="5" width="14" height="14" rx="2"/></svg><span>Listen</span>';
  button.onclick = () => {
    if (active) return stop();
    const error = pageError();
    if (error) play(view(),[error, ...pages.get(view())]);
    else play(view());
  };
  before.before(button);
  return button;
}
const buttons = new Map();
if (supported) {
  if (canSpeak) synth.getVoices?.();
  buttons.set(opening, listenButton($('#opening [data-do=sound]')));
  buttons.set(main, listenButton($('[data-do=settings]')));
  buttons.set(sheet, listenButton($('.sheetHead [data-do=close]')));
}

function refresh() {
  for (const [page, button] of buttons) {
    const playing = active?.page === page;
    button.hidden = !pages.get(page)?.some(part => canSpeak || recordings.has(part.text ?? part));
    button.disabled = muted;
    button.classList.toggle('speaking', playing);
    button.querySelector('span').textContent = playing ? 'Stop' : 'Listen';
    button.title = muted ? 'Unmute sound to listen' : playing ? 'Stop reading' : 'Read aloud';
  }
}

function stop() {
  clearTimeout(timer);
  if (active) {
    const previous = active;
    active = null; // Ignore late end/error events from a cancelled line.
    if (previous.line) synth.cancel();
    else player.pause();
  }
  refresh();
}

function play(page, parts = pages.get(page)) {
  stop();
  if (!supported || muted || document.hidden || page !== view() || !parts?.length) return;
  const queue = [];
  for (const part of parts) {
    const {text, speaker} = typeof part === 'string' ? {text:part} : part;
    // Exact matches only. A revised clue must never play an obsolete recording.
    const clip = player && recordings.get(text);
    if (clip) {
      queue.push({clip, words:spokenText(text), speaker});
      continue;
    }
    if (!canSpeak) continue;
    // Split longer passages at sentence boundaries, keeping short lines together.
    let chunk = '';
    for (const sentence of text.replace(/([^.!?”])\n+/g,'$1. ').replace(/([.!?][”"]?)\s+/g,'$1\n').split('\n')) {
      const words = spokenText(sentence);
      if (chunk && chunk.length + words.length > 150) {
        queue.push({words:chunk, speaker});
        chunk = '';
      }
      chunk = (chunk + ' ' + words).trim();
    }
    if (chunk) queue.push({words:chunk, speaker});
  }
  function next() {
    clearTimeout(timer);
    if (!queue.length) { active = null; refresh(); return; }
    const item = queue.shift();
    if (!item.clip) return speak(item);
    const take = {page};
    active = take;
    const fallback = () => {
      if (active !== take) return;
      clearTimeout(timer);
      player.pause();
      if (canSpeak) speak(item);
      else next();
    };
    player.onended = () => { if (active === take && player.ended) next(); };
    player.onerror = fallback;
    player.onplaying = () => {
      if (active !== take) return;
      clearTimeout(timer);
      // Leave room for the closing story as well as short radio messages.
      const duration = Number.isFinite(player.duration) ? player.duration : 30;
      timer = setTimeout(stop, 6000 + Math.min(duration, 45) * 1000);
    };
    timer = setTimeout(fallback, 3500);
    refresh();
    try {
      player.src = new URL('./voices/' + item.clip, import.meta.url).href;
      player.play().catch(fallback);
    } catch { fallback(); }
  }
  function speak(item) {
    const {words, speaker} = item;
    const line = new SpeechSynthesisUtterance(words);
    const voice = chooseVoice(speaker);
    if (voice) line.voice = voice;
    line.lang = voice?.lang || 'en-AU';
    line.rate = 0.98;
    line.pitch = 1;
    active = {page, line};
    let started = false;
    function failed(event) {
      if (active?.line !== line) return;
      if (started || !voice || voice.localService || localOnly || event?.error === 'not-allowed') return stop();
      localOnly = true;
      stop();
      speak(item);
    }
    line.onend = () => { if (active?.line === line) next(); };
    line.onerror = failed;
    // A blocked or stalled speech engine must never hold the film indefinitely.
    timer = setTimeout(failed, 4000);
    line.onstart = () => {
      if (active?.line !== line) return;
      started = true;
      clearTimeout(timer);
      timer = setTimeout(stop, 6000 + words.length * 130);
    };
    refresh();
    try { synth.speak(line); } catch { failed(); }
  }
  next();
}

function present(page, parts) {
  const seen = new Set();
  const lines = parts.filter(part => {
    const text = typeof part === 'string' ? part : part?.text;
    if (!text || seen.has(text)) return false;
    seen.add(text);
    return true;
  });
  pages.set(page, lines);
  if (page !== view() || page.hidden) return;
  if (auto) play(page);
  else stop();
}

function settings(state, save) {
  const unmuting = muted && !state.muted;
  muted = state.muted;
  auto = state.narration !== false;
  if (muted) stop();
  else if (unmuting && auto && view() === opening) play(opening);
  refresh();
  const status = $('#soundStatus');
  if (!status) return;
  if (!$('#voiceSetting')) {
    status.insertAdjacentHTML('afterend', supported
      ? '<button id="voiceSetting" class="wide">Read aloud automatically <span></span></button><p class="voiceHelp">Use Listen to hear the current line again. Muting sound also mutes voices.</p>'
      : '<p id="voiceSetting" class="voiceHelp">Read aloud is unavailable in this browser.</p>');
  }
  if (!supported) return;
  const toggle = $('#voiceSetting');
  toggle.setAttribute('aria-pressed', String(auto));
  toggle.querySelector('span').textContent = auto ? 'On' : 'Off';
  toggle.onclick = () => {
    state.narration = !auto;
    save();
    settings(state,save);
    if (!auto) stop();
    else play(sheet,[{text:'I’ll read the important parts aloud.', speaker:'Pip'}]);
  };
}

sheet.addEventListener('close', () => {
  if (!sheet.open && active?.page === sheet) stop();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
window.addEventListener('pagehide', stop);
window.addEventListener('online', () => { localOnly = false; });

export const reader = {
  settings,
  get speaking() { return !!active; },
  scene(speaker, text) { present(opening,[{speaker,text}]); },
  pause(paused) { if (paused) stop(); else if (auto && !active) play(opening); },
  room(...parts) { present(main,parts); },
  dialog(...parts) { present(sheet,parts); },
  feedback(text) { if (auto) play(view(),[text]); }
};
