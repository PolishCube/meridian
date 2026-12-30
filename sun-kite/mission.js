import {rooms} from './story.js';
export {rooms};

export const key = 'meridian.sun-kite.v1';
export const room = id => rooms.find(r=>r.id===id);
export const source = r => rooms.find(site=>site.gear?.use===r.id);
export const gear = rooms.flatMap(r=>r.gear || []);
export const ready = (state,r) => r.needs.every(id=>state.done.includes(id));
export const settings = ['motion','labels','muted','narration'];
export function fresh() {
  return {here:rooms[0].id, done:[], found:[], used:[], seen:[], drafts:{}, intro:false,
    labels:true, muted:false, narration:true, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches};
}

export function load() {
  const state = fresh();
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (!['done','seen','found','used'].every(k=>Array.isArray(data?.[k]))) return state;
    for (const k of [...settings,'intro']) if (typeof data[k]==='boolean') state[k]=data[k];
    // Rebuild in map order so a damaged save cannot strand the player behind a locked site.
    for (const r of rooms) {
      if (!ready(state,r)) continue;
      if (r.id===data.here) state.here=r.id;
      if (data.seen.includes(r.id)) state.seen.push(r.id);
      if (r.gear && data.found.includes(r.gear.id)) state.found.push(r.gear.id);
      const item=source(r)?.gear;
      if (item) {
        if (!state.found.includes(item.id) || !data.used.includes(item.id)) continue;
        state.used.push(item.id);
      }
      if (data.done.includes(r.id)) { state.done.push(r.id); continue; }
      const d=data.drafts?.[r.id];
      if (d) state.drafts[r.id]={
        answer:typeof d.answer==='string' ? d.answer.slice(0,24) : '',
        phase:r.id==='arch' && d.phase===1 ? 1 : 0
      };
    }
  } catch { /* Play in memory if storage is unavailable. */ }
  return state;
}

export function route(state,selected,held) {
  const here=room(state.here);
  const done=r=>state.done.includes(r.id);
  const open=r=>ready(state,r);
  const inventory=gear.filter(i=>state.found.includes(i.id)&&!state.used.includes(i.id));
  const complete=done(rooms.at(-1));
  const needed=source(here)?.gear;
  const fitted=!needed || state.used.includes(needed.id);
  const item=here.gear;
  const travel=(r,guide)=>({action:'travel',id:r.id,label:'Go to '+r.title,guide:guide || r.goal+'.'});
  function next() {
    if (held && held.use!==here.id) {
      const dest=room(held.use);
      if (open(dest)) return travel(dest,held.detail);
      return {action:'away',label:'Put away '+held.name.toLowerCase(),guide:'Finish the mirror in the loft before taking the reel to the arch.'};
    }
    if (complete) return {action:'end',label:'Replay the ending',guide:'Use the map to revisit any puzzle, or watch the sun come down again.'};
    if (item && !state.found.includes(item.id) && (done(here)||selected==='case'||item===needed)) {
      if (selected==='case') return {action:'take',spot:'case',label:'Take '+item.name.toLowerCase(),guide:item.detail};
      return {action:'case',spot:'case',label:'Check orange case',guide:'Look in the orange case for the '+item.name.toLowerCase()+'.'};
    }
    if (!fitted) {
      if (!inventory.includes(needed)) return travel(source(here),needed.detail);
      return {action:'fit',spot:'station',label:'Use '+needed.name.toLowerCase(),guide:needed.detail};
    }
    if (!done(here)) return {action:'work',spot:'station',label:'Measure the '+here.device.toLowerCase(),guide:here.task};
    return travel(rooms.find(r=>open(r)&&!done(r)));
  }
  return {here,done,open,complete,inventory,needed,fitted,next:next()};
}
