const worker = navigator.serviceWorker;
const script = new URL('../sw.js', import.meta.url);
const registration = worker?.register(script, {updateViaCache: 'none'}).catch(() => null);

export const offlineReady = Promise.resolve(registration).then(reg => {
  if (!reg) return false;
  if (reg.active) return true;
  const installing = reg.installing || reg.waiting;
  if (!installing) return false;
  return new Promise(resolve => {
    function check() {
      if (!['activated', 'redundant'].includes(installing.state)) return;
      installing.removeEventListener('statechange', check);
      resolve(installing.state === 'activated');
    }
    installing.addEventListener('statechange', check);
    check();
  });
});

// Apply a new release at launch. After any interaction, let the player
// finish this turn and use the new release at the next navigation.
if (worker?.controller) {
  const refresh = () => {
    if (!document.querySelector('#warning:not([hidden])')) location.reload();
  };
  const keepPlaying = () => worker.removeEventListener('controllerchange', refresh);
  worker.addEventListener('controllerchange', refresh, {once:true});
  document.addEventListener('pointerdown', keepPlaying, {once:true});
  document.addEventListener('keydown', keepPlaying, {once:true});
}

export async function checkForUpdate(button) {
  button.disabled = true;
  button.textContent = 'Checking for updates…';
  try {
    const reg = await registration;
    if (!reg) throw new Error('Offline storage unavailable');
    if (!reg.installing) await reg.update();
    const next = reg.installing || reg.waiting;
    if (next && next.state !== 'activated') {
      await new Promise((resolve, reject) => {
        const timer = setTimeout(reject, 60000);
        function check() {
          if (!['activated', 'redundant'].includes(next.state)) return;
          clearTimeout(timer);
          next.removeEventListener('statechange', check);
          if (next.state === 'activated') resolve();
          else reject();
        }
        next.addEventListener('statechange', check);
        check();
      });
    }
    if (document.querySelector('#warning:not([hidden])')) {
      button.textContent = 'Update checked. Saving is unavailable.';
    } else {
      location.reload();
    }
  } catch {
    button.textContent = 'Couldn’t update. Try again';
  } finally {
    button.disabled = false;
  }
}
