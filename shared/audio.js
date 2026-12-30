import { media, playFile, effectURL } from './media.js';

// A Home Screen app can get stuck resuming Web Audio on iOS. Play media
// directly in the tap handler there, including on iPads in desktop mode.
const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let context, started = false, muted = false;
const clips = new Map();
const effects = new Set();

function clip(name) {
  if (!clips.has(name)) {
    const buffer = fetch(effectURL(name))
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

export function startAudio() {
  if (muted || document.hidden) return;
  if (!started) {
    started = true;
    try {
      if (navigator.audioSession) navigator.audioSession.type = 'playback';
    } catch { /* Audio session selection is optional. */ }
    if (!appleMobile) {
      try { context = new AudioContext(); }
      catch { /* Use media elements when Web Audio is unavailable. */ }
    }
    if (context) play('ambience',true);
  }
  if (!context || media.has('ambience')) playFile('ambience',true);
  if (context && context.state !== 'running') {
    context.resume().catch(() => {
      if (!context || muted || document.hidden) return;
      context.close().catch(() => {});
      context = null;
      playFile('ambience',true);
    });
  }
}

export function cue(name) {
  if (started && !muted && !document.hidden) return play(name,false);
}

function pause() {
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
