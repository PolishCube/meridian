import { offlineReady, checkForUpdate } from './shared/offline.js';
import {load as ship, systems as decks} from './last-light/mission.js';
import {load as colony, systems as sites} from './forgotten-colony/mission.js';
import {load as sea, systemList as stations} from './glass-sea/mission.js';
import {load as sky, systems as flight} from './sky-post/mission.js';
import {load as bloom, rooms as gardens} from './night-bloom/mission.js';
import {load as kite, rooms as ridge} from './sun-kite/mission.js';

const help = document.querySelector('dialog');
document.querySelector('#refresh-game').onclick = event => checkForUpdate(event.currentTarget);
document.querySelector('#help-button').addEventListener('click', () => help.showModal());
offlineReady.then(ready => {
  document.querySelector('#offline').textContent = ready
    ? 'All stories are ready to play offline.'
    : 'Offline play is unavailable. Stay online while playing.';
});

function progress(id, state, systems) {
  const action = document.querySelector('#' + id + ' .action');
  const solved = state.solved ?? state.done;
  const count = systems.filter(room => solved.includes(room.id)).length;
  const complete = count === systems.length;
  action.querySelector('span').textContent = complete ? 'Revisit story' : state.intro ? 'Continue' : 'Start story';
  action.querySelector('small')?.remove();
  if (state.intro) {
    const status = document.createElement('small');
    status.textContent = complete ? 'Complete' : count + ' / ' + systems.length + ' solved';
    action.querySelector('svg').before(status);
  }
}

// Also refresh when the browser restores this page from its back/forward cache.
function refresh() {
  progress('ship', ship(), decks);
  progress('colony', colony(), sites);
  progress('sea', sea(), stations);
  progress('sky', sky(), flight);
  progress('bloom', bloom(), gardens);
  progress('kite', kite(), ridge);
  try {
    localStorage.setItem('meridian.storage-check', '1');
    localStorage.removeItem('meridian.storage-check');
  } catch {
    document.querySelector('footer span').textContent = 'Saving is unavailable in this browser. Switching stories will lose new progress.';
  }
}
refresh();
window.addEventListener('pageshow', refresh);
window.addEventListener('storage', event => {
  if (event.key === null || event.key.endsWith('.v1')) refresh();
});
