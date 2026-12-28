import { rooms, items, encounters } from './story.js';
export const key = 'meridian.glass-sea.v1';
export const room = id => rooms.find(r=>r.id===id);
export const systemList = rooms.filter(r=>r.rows);
export const part = id => items.find(i=>i.id===id);
export const source = r => items.find(i=>i.from===r.id);
export const clamp = v => Number.isInteger(v) ? Math.max(0,Math.min(10,v)) : 0;
export function fresh(){
  return {here:'pier', done:[], seen:[], found:[], used:[], drafts:{}, whale:{}, intro:false, labels:true, muted:false, narration:true,
    motion:!matchMedia('(prefers-reduced-motion: reduce)').matches};
}
export function load(){
  const s=fresh();
  try {
    const data=JSON.parse(localStorage.getItem(key));
    if (!data || !['done','seen','found','used'].every(k=>Array.isArray(data[k]))) return s;
    for (const k of ['intro','motion','labels','muted','narration']) if (typeof data[k]==='boolean') s[k]=data[k];
    for (const i of items) {
      if (data.found.includes(i.id)) s.found.push(i.id);
      if (s.found.includes(i.id) && data.used.includes(i.id)) s.used.push(i.id);
    }
    for (const r of rooms) {
      if (!r.needs.every(id=>s.done.includes(id))) continue;
      if (r.id===data.here) s.here=r.id;
      if (data.seen.includes(r.id)) s.seen.push(r.id);
      if (data.done.includes(r.id) && (!r.part || s.used.includes(r.part))) s.done.push(r.id);
      const d=data.drafts?.[r.id];
      if (d && r.rows) s.drafts[r.id]={x:clamp(d.x),y:clamp(d.y), graph:!!d.graph,
        a:[2,3].includes(d.a)?d.a:1,b:[2,3].includes(d.b)?d.b:1,
        op:['sum','ab','ba','x','y'].includes(d.op)?d.op:'',hint:clamp(d.hint)};
    }
    const whale=data.whale;
    if (typeof whale?.hello==='string' && /^[sl]{2}$/.test(whale.hello)) {
      s.whale.hello=whale.hello;
      for(const [id,scene] of Object.entries(encounters)){
        if(Number.isInteger(whale[id]) && scene.choices[whale[id]]) s.whale[id]=whale[id];
      }
    }
    if(s.done.includes('crossing') && whale?.goodbye===true) s.whale.goodbye=true;
  } catch { /* Continue in memory if storage is blocked. */ }
  return s;
}

export function route(state){
  const done = r => state.done.includes(r.id);
  const open = r => r.needs.every(id=>state.done.includes(id));
  const found = i => state.found.includes(i.id);
  const used = r => state.used.includes(r.part);
  const inventory = items.filter(i=>found(i)&&!state.used.includes(i.id));
  const complete = done(room('crossing'));
  const available = r => r.id==='pier' || done(r);
  const here=room(state.here);
  const go = (to,guide) => ({action:'travel',id:to,label:'Go to '+room(to).title,guide});
  function next(selected,held){
    const r=here, item=source(r), want=part(r.part);
    const pickup = () => selected==='case'
      ? {action:'take',spot:'case',label:'Take '+item.name.toLowerCase(),guide:item.detail}
      : {action:'case',spot:'case',label:'Check orange case',guide:'Check the orange case for the '+item.name.toLowerCase()+'.'};
    if (held && (r.part!==held || used(r))) {
      const dest=rooms.find(d=>d.part===held);
      return go(dest.id,part(held).detail);
    }
    if (complete) return {action:'end',label:'Replay the ending',guide:'Choose a place on the map to try a puzzle again.'};
    if (item && available(r) && !found(item) && (selected==='case'||done(r))) return pickup();
    if (!done(r)) {
      if (want && !used(r)) {
        if (found(want)) return {action:'fit',spot:'station',label:r.friend?'Give '+r.friend+' the '+want.name.toLowerCase():'Fit the lamp fuse',guide:want.detail};
        if (want.from===r.id) return pickup();
        return go(want.from,'Bring the '+want.name.toLowerCase()+' back to '+r.friend+'.');
      }
      return {action:'work',spot:'station',label:'Adjust '+r.device.toLowerCase(),guide:r.task};
    }
    const dest = rooms.find(d=>!done(d)&&open(d));
    return go(dest.id,dest.goal+'.');
  }
  return {here,done,open,complete,inventory,found,used,available,next};
}
