import { rooms, names } from './story.js';
export { rooms };
export const key = 'meridian.night-bloom.v1';
export const room = id => rooms.find(r => r.id === id);
export const open = (state,r) => r.needs.every(id => state.done.includes(id));
export const draft = () => ({answer:'', marks:[], drops:[], spins:0, clear:0, slot:-1, stamp:[0,0,0], hint:0});

export function fresh() {
  return {
    intro:false, here:'airlock', done:[], seen:[], wrench:'case', drafts:{}, moth:'',
    motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,
    muted:false, narration:true, labels:true
  };
}

// A reloaded experiment must use the exact readings the player saw.
function restoreDraft(saved) {
  const d = draft();
  if (!saved) return d;
  if (typeof saved.answer === 'string') d.answer = saved.answer.slice(0,16);
  if (Array.isArray(saved.marks)) d.marks = [...new Set(saved.marks.filter(i => Number.isInteger(i) && i >= 0 && i < 9))];
  if (Array.isArray(saved.drops) && saved.drops.length === 20 && saved.drops.every(x => typeof x === 'boolean')) d.drops = saved.drops;
  if (Number.isSafeInteger(saved.spins) && saved.spins > 0 && Number.isInteger(saved.clear) &&
      saved.clear >= 0 && saved.clear <= saved.spins && Number.isInteger(saved.slot) && saved.slot >= 0 && saved.slot < 8) {
    d.spins = saved.spins;
    d.clear = saved.clear;
    d.slot = saved.slot;
  }
  if (Array.isArray(saved.stamp)) d.stamp = [3,2,4].map((n,i) => {
    const index = saved.stamp[i];
    return Number.isInteger(index) && index >= 0 && index < n ? index : 0;
  });
  if ([1,2].includes(saved.hint)) d.hint = saved.hint;
  return d;
}

export function load() {
  const state = fresh();
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (!data || !Array.isArray(data.done)) return state;
    for (const option of ['intro','muted','narration','motion','labels']) {
      if (typeof data[option] === 'boolean') state[option] = data[option];
    }
    if (['kit','fitted'].includes(data.wrench)) state.wrench = data.wrench;
    if (names.includes(data.moth)) state.moth=data.moth;
    for (const r of rooms) {
      if (!open(state,r)) continue;
      if (data.here === r.id) state.here = r.id;
      if (Array.isArray(data.seen) && data.seen.includes(r.id)) state.seen.push(r.id);
      if (data.drafts?.[r.id]) state.drafts[r.id] = restoreDraft(data.drafts[r.id]);
      if (data.done.includes(r.id)) {
        if (r.id === 'pool' && !state.drafts.pool?.drops.length) continue;
        state.done.push(r.id);
        state.wrench = 'fitted';
      }
    }
  } catch { /* Storage can be blocked or hold an incomplete save. */ }
  return state;
}

export function next(state, selected) {
  const r = room(state.here);
  if (state.wrench === 'case') {
    return selected === 'case'
      ? {action:'take', spot:'case', label:'Take the wrench', guide:'The wrench fits the bolt on the vent.'}
      : {action:'case', spot:'case', label:'Check the orange case', guide:'Look in the orange case for a tool to loosen the vent.'};
  }
  if (state.wrench === 'kit') {
    return {action:'fit', spot:'device', label:'Fit the wrench', guide:'Fit the wrench from your kit to the vent.'};
  }
  if (!state.done.includes(r.id)) return {action:'work', spot:'device', label:'Use the '+r.device.toLowerCase(), guide:r.goal+'.'};
  const dest = rooms.find(place => open(state,place) && !state.done.includes(place.id));
  if (dest) return {action:'travel', id:dest.id, label:'Go to '+dest.title, guide:dest.goal+' at '+dest.title+'.'};
  return {action:'end', label:'Replay the ending', guide:'Your seed packet is in the Notebook. Use the map to practise any puzzle.'};
}
