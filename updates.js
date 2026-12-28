// Each game is a separate static site. Resolve the worker relative to this
// module so a story opened directly still updates the whole collection.
const worker = navigator.serviceWorker;
const script = new URL('./sw.js', import.meta.url);
const register = () => worker.register(script, {updateViaCache:'none'});

function activated(candidate) {
  return new Promise((resolve, reject) => {
    if (!candidate) return reject();
    const timer = setTimeout(() => finish(false), 90000);
    function finish(ok) {
      clearTimeout(timer);
      candidate.removeEventListener('statechange', check);
      if (ok) resolve();
      else reject();
    }
    function check() {
      if (candidate.state === 'activated') finish(true);
      if (candidate.state === 'redundant') finish(false);
    }
    candidate.addEventListener('statechange', check);
    check();
  });
}

// A manual refresh can also repair a missing or stale file in the current
// release. Fetch inside the worker to bypass its own cache-first handler.
export async function refreshGame() {
  const previous = worker.controller;
  const reg = await register();
  if (!reg.installing && !reg.waiting) await reg.update();
  const next = reg.installing || reg.waiting || reg.active;
  await activated(next);
  if (next !== previous) return; // The installer just downloaded everything.
  await new Promise((resolve, reject) => {
    const {port1, port2} = new MessageChannel();
    const timer = setTimeout(() => { port1.close(); reject(); }, 90000);
    port1.onmessage = event => {
      clearTimeout(timer);
      port1.close();
      if (event.data === 'refreshed') resolve();
      else reject();
    };
    next.postMessage('refresh-game', [port2]);
  });
}

export function watchUpdates({blocked, busy}) {
  if (/^\?game-updated=\d+$/.test(location.search)) {
    history.replaceState(history.state, '', location.pathname + location.hash);
  }
  let controller = worker?.controller;
  let refreshing = false, pending = false, checking = false;
  const registration = worker && register();
  const ready = worker ? registration.then(async reg => {
    await activated(reg.active || reg.installing || reg.waiting);
    return true;
  }).catch(() => false) : Promise.resolve(false);

  // Give the player time to finish an action or defer the reload. Never
  // write a save here: another tab may have more recent progress.
  function announce() {
    if (document.getElementById('game-update')) return;
    const bar = document.createElement('div');
    bar.id = 'game-update';
    bar.innerHTML = '<span role="status"></span><button type="button">Later</button>';
    const label = bar.firstChild;
    document.body.append(bar);
    let timer;
    function defer() {
      clearTimeout(timer);
      bar.remove();
    }
    bar.lastChild.onclick = defer;
    function apply() {
      if (refreshing) return defer();
      const reason = blocked();
      const wait = reason || busy() || document.hidden || document.querySelector('dialog[open], input:focus, :active:not(html,body)');
      const text = 'New version ready. ' + (reason || (wait ? 'Finish your turn first.' : 'Updating automatically…'));
      if (text !== label.textContent) {
        label.textContent = text;
      } else if (!wait) {
        location.reload();
        return;
      }
      timer = setTimeout(apply, wait ? 1000 : 3000);
    }
    apply();
  }

  async function changed() {
    const next = worker.controller;
    if (!next || next.scriptURL !== script.href || next === controller) return;
    const previous = controller;
    controller = next;
    if (!previous || pending) return; // First installation is already current.
    try { await activated(next); } catch { return; }
    if (controller !== next) return;
    pending = true;
    if (!refreshing) announce();
  }

  async function check() {
    if (checking || refreshing || pending || document.hidden || !navigator.onLine) return;
    checking = true;
    try {
      const reg = await registration.catch(register);
      if (reg.active && !reg.installing && !reg.waiting) await reg.update();
      await changed();
    } catch { /* The installed game remains playable offline. */ }
    finally { checking = false; }
  }
  if (worker) {
    worker.addEventListener('controllerchange', changed);
    if (controller) ready.then(ok => { if (ok) check(); });
    window.addEventListener('online', check);
    window.addEventListener('pageshow', event => { if (event.persisted) check(); });
    document.addEventListener('visibilitychange', check);
    setInterval(check, 15 * 60 * 1000);
  }

  async function refresh(button) {
    if (refreshing) return;
    if (!worker || (!navigator.onLine && !pending)) {
      button.textContent = worker ? 'Offline. Reconnect to refresh.' : 'Offline storage unavailable.';
      return;
    }
    const before = blocked();
    if (before) { button.textContent = before; return; }
    refreshing = true;
    button.disabled = true;
    button.textContent = 'Refreshing game files…';
    try {
      if (!pending) await refreshGame();
      const reason = blocked();
      if (reason) button.textContent = reason;
      else if (!button.closest('dialog[open]')) setTimeout(announce);
      else location.reload();
    } catch {
      button.textContent = 'Couldn’t refresh. Tap to retry.';
    } finally {
      button.disabled = false;
      refreshing = false;
    }
  }
  return {ready, refresh};
}
