import {watchUpdates} from '../updates.js';

const updates = watchUpdates({
  blocked: () => document.querySelector('#warning:not([hidden])')
    ? 'Saving is unavailable. Keep this game open.' : '',
  // Leave active puzzles, practice attempts and spoken lines uninterrupted.
  busy: () => !!document.querySelector('#answer, #adventure.working, .listen.speaking')
});

export const offlineReady = updates.ready;
export const checkForUpdate = updates.refresh;
