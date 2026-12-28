// Keep the spoken version separate from the notation in the diagrams.
export function spokenText(text) {
  const operators = {'+':'plus', '−':'minus', '×':'times', '÷':'divided by',
    '=':'equals', '≠':'does not equal', '≈':'is about', 'π':'pi', '→':', so', '·':'.', '•':'.'};
  return text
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
    .replace(/[+−×÷=≠≈π→·•]/g, symbol => ' ' + operators[symbol] + ' ')
    .replace(/\b([xy])\b/g, letter => letter === 'x' ? 'ex' : 'why')
    .replace(/\s+([.,?!])/g,'$1').replace(/\s+/g,' ').trim();
}

const $ = selector => document.querySelector(selector);
const opening = $('#opening'), main = $('main'), sheet = $('#sheet');
const synth = window.speechSynthesis;
const supported = !!(synth?.speak && window.SpeechSynthesisUtterance);
let auto = true, muted = false, active, timer;
const pages = new Map();
const view = () => sheet.open ? sheet : opening.hidden ? main : opening;

// Some browsers populate the list only after the first request. Prefer
// installed English voices so narration can also work without a network.
function voices() {
  const score = v => (/^en[-_]AU$/i.test(v.lang) ? 2 : 0) + (v.default ? 1 : 0);
  const english = (synth.getVoices?.() || []).filter(v => /^en($|[-_])/i.test(v.lang));
  const installed = english.filter(v => v.localService);
  return (installed.length ? installed : english).sort((a,b) => score(b) - score(a));
}

// Keep the same character voices between scenes when several are installed.
function chooseVoice(cast, speaker) {
  const preferred = {
    Mike:/David|Daniel|Mark/, Rae:/Catherine|Karen|Samantha/,
    Nia:/Catherine|Karen|Samantha/, Tess:/Zira|Serena|Moira/
  }[speaker];
  const role = {Mike:1, Tess:1, Lumen:1, Rae:2, Nia:2, 'Captain Vega':2}[speaker] || 0;
  return (preferred && cast.find(v=>preferred.test(v.name))) || cast[role] || cast[0];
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
  voices();
  buttons.set(opening, listenButton($('#opening [data-do=sound]')));
  buttons.set(main, listenButton($('[data-do=settings]')));
  buttons.set(sheet, listenButton($('.sheetHead [data-do=close]')));
}

function refresh() {
  for (const [page, button] of buttons) {
    const playing = active?.page === page;
    button.hidden = !pages.get(page)?.length;
    button.disabled = muted;
    button.classList.toggle('speaking', playing);
    button.querySelector('span').textContent = playing ? 'Stop' : 'Listen';
    button.title = muted ? 'Unmute sound to listen' : playing ? 'Stop reading' : 'Read aloud';
  }
}

function stop() {
  clearTimeout(timer);
  if (active) {
    active = null; // Ignore late end/error events from a cancelled line.
    synth.cancel();
  }
  refresh();
}

function play(page, parts = pages.get(page)) {
  stop();
  if (!supported || muted || document.hidden || page !== view() || !parts?.length) return;
  const cast = voices();
  const queue = [];
  for (const part of parts) {
    const {text, speaker} = typeof part === 'string' ? {text:part} : part;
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
    const {words, speaker} = queue.shift();
    const line = new SpeechSynthesisUtterance(words);
    const voice = chooseVoice(cast,speaker);
    if (voice) line.voice = voice;
    line.lang = voice?.lang || 'en-AU';
    line.rate = 0.92;
    line.pitch = {Pip:1.06, Mike:0.94, Nia:1.04, Tess:0.97, Lumen:1.1}[speaker] || 1;
    active = {page, line};
    line.onend = () => { if (active?.line === line) next(); };
    line.onerror = () => { if (active?.line === line) stop(); };
    // A blocked or stalled speech engine must never hold the film indefinitely.
    timer = setTimeout(stop, 4000);
    line.onstart = () => {
      if (active?.line !== line) return;
      clearTimeout(timer);
      timer = setTimeout(stop, 6000 + words.length * 130);
    };
    refresh();
    try { synth.speak(line); } catch { stop(); }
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

export const reader = {
  settings,
  get speaking() { return !!active; },
  scene(speaker, text) { present(opening,[{speaker,text}]); },
  pause(paused) { if (paused) stop(); else if (auto && !active) play(opening); },
  room(...parts) { present(main,parts); },
  dialog(...parts) { present(sheet,parts); },
  feedback(text) { if (auto) play(view(),[text]); }
};
