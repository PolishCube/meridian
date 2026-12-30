import { rooms, replies } from './story.js';
import { draft } from './maths.js';

export const key = 'meridian.sky-post.v1';
export const systems = rooms;
export const room = id => rooms.find(r=>r.id===id);
export const tools = rooms.filter(r=>r.gear).map(r=>({...r.gear, from:r.id}));
export const settings = ['labels','motion','muted','narration'];

export function fresh() {
  return {
    here:rooms[0].id, intro:false, done:[], seen:[], found:[], used:[], drafts:{}, reply:null,
    labels:true, motion:!matchMedia('(prefers-reduced-motion: reduce)').matches, muted:false, narration:true
  };
}

export function load() {
  const s=fresh();
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if (!data || !['done','seen','found','used'].every(k=>Array.isArray(data[k]))) return s;
    for (const k of ['intro',...settings]) if (typeof data[k]==='boolean') s[k]=data[k];
    // Validate the route in prerequisite order so a lost item can't strand a player.
    for (const r of rooms) {
      if (!s.intro || !r.needs.every(n=>s.done.includes(n))) continue;
      if (data.here===r.id) s.here=r.id;
      if (data.seen.includes(r.id)) s.seen.push(r.id);
      if (r.gear && data.found.includes(r.gear.id)) s.found.push(r.gear.id);
      const tool=tools.find(t=>t.use===r.id);
      if (tool) {
        if (!s.found.includes(tool.id) || !data.used.includes(tool.id)) continue;
        s.used.push(tool.id);
      }
      if (data.done.includes(r.id)) s.done.push(r.id);
      else if (data.drafts?.[r.id]) s.drafts[r.id]=draft(r,data.drafts[r.id]);
    }
    if (s.done.length===rooms.length && Number.isInteger(data.reply) && replies[data.reply]) s.reply=data.reply;
  } catch { /* Keep the session playable if local storage isn't available. */ }
  return s;
}

export function route(s) {
  const here=room(s.here);
  const done=r=>s.done.includes(r.id);
  const open=r=>r.needs.every(id=>s.done.includes(id));
  const inventory=tools.filter(t=>s.found.includes(t.id) && !s.used.includes(t.id));
  const needed=tools.find(t=>t.use===here.id && !s.used.includes(t.id));
  const complete=rooms.every(done);

  function next(selected,held) {
    const go=r=>({action:'travel',id:r.id,label:'Go to '+r.title,guide:r.goal+'.'});
    const gear=here.gear;
    if (complete) return {action:'end', label:'Read the letter',guide:'Use the map to practise any puzzle or read Nia’s letter again.'};
    if (held && held.use!==here.id && open(room(held.use))) return go(room(held.use));
    if (gear && !s.found.includes(gear.id) && (selected==='case' || done(here) || needed?.id===gear.id)) {
      return selected==='case'
        ? {action:'take',spot:'case',label:'Take the '+gear.name.toLowerCase(),guide:gear.detail}
        : {action:'case',spot:'case',label:'Check the orange case',guide:'Look in the orange case for the '+gear.name.toLowerCase()+'.'};
    }
    if (needed) {
      if (!inventory.includes(needed)) return {...go(room(needed.from)), guide:'Find the '+needed.name.toLowerCase()+' in the '+room(needed.from).title+'.'};
      return {action:'fit',spot:'station',label:'Use the '+needed.name.toLowerCase(),guide:needed.detail};
    }
    if (!done(here)) return {action:'work',spot:'station',label:'Set the '+here.device.toLowerCase(),guide:here.task};
    return go(rooms.find(r=>open(r) && !done(r)));
  }
  return {here,open,done,needed,complete,inventory,next};
}
