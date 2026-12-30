export const media = new Map();
// A story can reuse an existing set of effects, including offline on iOS.
export const effectURL = name => `${document.body.dataset.effects || './audio'}/${name}.wav`;

export async function playFile(name,loop) {
  let file = media.get(name);
  // Some native players finish short effects before play() resolves and
  // then stall on a seek back to zero. Start each effect on a fresh player.
  if (!loop) file?.pause();
  if (!loop || !file || file.error) {
    file = new Audio();
    file.crossOrigin = 'anonymous';
    file.setAttribute('playsinline','');
    file.setAttribute('webkit-playsinline','');
    file.src = effectURL(name);
    file.loop = loop;
    media.set(name,file);
  }
  if (loop && !file.paused) return true;
  let timer, finish;
  try {
    // A pending play() can leave paused=false even though no sound started.
    // Discard that player so the next tap gets a fresh attempt.
    const timeout = new Promise(resolve => {
      timer = setTimeout(() => {
        file.pause();
        if (media.get(name) === file) media.delete(name);
        resolve(false);
      },5000);
    });
    const started = file.play().then(() => true);
    if (loop) return await Promise.race([started,timeout]);
    const ended = new Promise(resolve => {
      finish = () => resolve(true);
      file.addEventListener('ended',finish,{once:true});
    });
    return await Promise.race([started,ended,timeout]);
  } catch {
    // A later tap can retry if the browser blocked playback.
    return false;
  } finally {
    if (finish) file.removeEventListener('ended',finish);
    clearTimeout(timer);
  }
}
