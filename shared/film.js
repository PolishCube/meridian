import { reader } from './reader.js';
import { $, icon, art, still } from './stage.js';

export function createFilm(shots, title, lastAction, duration = 7400) {
  const host = $('#opening');
  const screen = $('#screen');
  let index, paused, finish, frame, elapsed, last;

  function startFilm(motion, onFinish) {
    $('main').hidden = true;
    host.hidden = false;
    finish = onFinish;
    paused = !motion;
    host.style.setProperty('--duration', duration + 'ms');
    for (const [, , , backdrop] of shots) new Image().src = './art/' + backdrop + '.webp';
    show(0);
    window.scrollTo(0, 0);
  }

  function show(i) {
    cancelAnimationFrame(frame);
    if (i >= shots.length) {
      host.hidden = true;
      screen.replaceChildren();
      $('main').hidden = false;
      finish();
      return;
    }
    index = Math.max(0, i);
    const [place, who, line, backdrop] = shots[index];
    screen.className = 'shot' + index;
    screen.dataset.shot = backdrop;
    screen.innerHTML = still(backdrop) + (index === 0
      ? `<div class="titles"><span>Meridian</span><strong>${title}</strong></div>` : '');
    $('#line').innerHTML = art(who.toLowerCase()) + `<div><b>${who}</b><small>${place}</small><p>${line}</p></div>`;
    reader.scene(who,line);
    $('#reel').innerHTML = shots.map((_, n) => `<span class="${n === index ? 'now' : n < index ? 'past' : ''}"></span>`).join('');
    $('[data-do=prev]').disabled = !index;
    $('[data-do=advance]').innerHTML = (index === shots.length - 1 ? lastAction : 'Next') + icon('arrow');
    elapsed = 0;
    host.style.setProperty('--elapsed','0%');
    sync();
  }

  function tick(now) {
    elapsed += Math.min(100, Math.max(0, now - last));
    last = now;
    if (elapsed >= duration && !reader.speaking) return show(index + 1);
    host.style.setProperty('--elapsed', Math.min(100, elapsed / duration * 100) + '%');
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    host.classList.toggle('paused', paused || document.hidden);
    $('[data-do=pause]').innerHTML = paused ? icon('play') + ' Play' : icon('pause') + ' Pause';
    if (!paused && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  function filmAction(action) {
    if (action === 'prev') show(index - 1);
    if (action === 'advance') show(index + 1);
    if (action === 'skip') show(shots.length);
    if (action === 'pause') { paused = !paused; reader.pause(paused); sync(); }
  }
  document.addEventListener('visibilitychange', () => { if (!host.hidden) sync(); });
  return { startFilm, filmAction };
}
