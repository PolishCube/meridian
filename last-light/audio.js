import { media, playFile } from '../shared/media.js';

let context, resumeTimer, started = false, muted = false;
const clips = new Map();
const effects = new Set();

function clip(name) {
  if (!clips.has(name)) {
    const buffer = fetch(`./audio/${name}.wav`)
      .then(response => response.arrayBuffer())
      .then(bytes => context.decodeAudioData(bytes))
      .catch(() => { clips.delete(name); return null; });
    clips.set(name,buffer);
  }
  return clips.get(name);
}

async function play(name,loop) {
  if (!context) return playFile(name,loop);
  const buffer = await clip(name);
  if (!context || (!loop && (muted || document.hidden))) return false;
  if (!buffer) return !muted && !document.hidden && playFile(name,loop);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = loop;
  source.connect(context.destination);
  if (!loop) {
    effects.add(source);
    source.onended = () => effects.delete(source);
  }
  source.start();
  return context.state === 'running';
}

// An iOS Home Screen app can leave resume() pending indefinitely. Fall back
// to direct playback if it stalls, and ignore old attempts after a pause.
function resume() {
  function finish() {
    if (resumeTimer !== timer) return;
    clearTimeout(timer);
    resumeTimer = null;
    if (context.state === 'running' || muted || document.hidden) return;
    context.close().catch(() => {});
    context = null;
    clips.clear();
    playFile('ship',true);
  }
  const timer = resumeTimer = setTimeout(finish,1500);
  context.resume().then(finish,finish);
}

export function startAudio() {
  if (muted || document.hidden) return;
  if (!started) {
    started = true;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch { /* Audio session selection is optional. */ }
    // Loop one decoded buffer on the audio clock, including on iPad.
    // A looping media element can pause while seeking back to the start.
    try { context = new AudioContext(); }
    catch { /* Use media elements when Web Audio is unavailable. */ }
    if (context) play('ship',true);
  }
  if (!context || media.has('ship')) playFile('ship',true);
  if (context && context.state !== 'running' && !resumeTimer) resume();
}

export function cue(name) {
  if (started && !muted && !document.hidden) return play(name,false);
}

function pause() {
  clearTimeout(resumeTimer);
  resumeTimer = null;
  for (const file of media.values()) file.pause();
  for (const source of effects) source.stop();
  effects.clear();
  context?.suspend().catch(() => {});
}
function sync() {
  if (!started || muted) return;
  if (document.hidden) pause();
  else startAudio();
}

export function setMuted(value) {
  muted = value;
  if (muted) pause();
}

document.addEventListener('visibilitychange',sync);
window.addEventListener('pagehide',pause);
window.addEventListener('pageshow',sync);
