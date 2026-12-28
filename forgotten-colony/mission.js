import story from './story.js';

export const rooms = story.rooms;
export const systems = rooms.filter(r => r.puzzle);
export const roomBy = id => rooms.find(r => r.id === id);
export const itemBy = id => story.items.find(i => i.id === id);
export const device = r => r.hotspots.find(s => s.kind === 'device');
export const clues = r => r.hotspots.filter(s => s.kind === 'detail');
export const saveKey = 'meridian.forgotten-colony.v1';

export function fresh() {
  return {
    room: rooms[0].id, solved: [], seen: [], found: [], used: [], visited: [rooms[0].id],
    plans: {}, drafts: {}, hints: {}, intro: false, labels: true, muted:false, narration:true, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches
  };
}
export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey));
    if (saved && roomBy(saved.room) && ['solved','seen','found','used','visited'].every(k => Array.isArray(saved[k])))
      return {...fresh(), ...saved};
  } catch { /* Private browsing can block local storage. */ }
  return fresh();
}
export const add = (list, id) => { if (!list.includes(id)) list.push(id); };

export class Mission {
  constructor(state) { this.state = state; }
  get room() { return roomBy(this.state.room); }
  get complete() { return systems.every(r => this.done(r)); }
  done(room = this.room) { return this.state.solved.includes(room.id); }
  open(room) { return room.requiredRooms.every(id => this.state.solved.includes(id)); }
  seen(id) { return this.state.seen.includes(id); }
  used(id) { return this.state.used.includes(id); }
  found(id) { return this.state.found.includes(id); }
  helping(id) { return this.used(id); }
  get crewReady() { return this.room.puzzle?.requiredCrew?.every(id => this.helping(id)) ?? true; }
  get inventory() {
    return story.items.filter(i => this.found(i.id) &&
      !rooms.some(r => r.hotspots.some(s => s.consumeItem && s.requiredItemId === i.id && this.used(s.id))));
  }
  locked(s) {
    return s.kind === 'exit' ? !this.open(roomBy(s.targetRoomId)) : s.availableAfterSolved && !this.done();
  }
  get ready() {
    return !this.done() && this.room.puzzle && this.crewReady &&
      (!this.room.activationId || this.used(this.room.activationId));
  }
  stage(r = this.room) {
    let stage = 'start';
    if (this.done(r)) stage = r.hotspots.some(s => s.availableAfterSolved && this.found(s.itemId)) ? 'taken' : 'done';
    else if (this.used(r.activationId)) stage = 'ready';
    else if (r.hotspots.some(s => s.itemId && this.found(s.itemId))) stage = 'empty';
    else if (r.id === 'landing' && this.seen('landing-case')) stage = 'open';
    return stage;
  }
  objective(r = this.room) {
    if (this.done(r)) return 'System restored';
    if (r.id === 'relay') return this.used('tess') ? 'Tess’s radio works.' : this.found('coil') ? 'Give Tess the coil.' : r.objective;
    if (r.id === 'tram' && this.found('coil')) return this.used('tess') ? 'Coil delivered.' : 'Take the coil to Tess.';
    if (r.id === 'lift' && this.used('nia')) return 'Nia has sent the plans.';
    if (r.id === 'dome' && !r.puzzle.requiredCrew.every(id => this.used(id))) return 'Get the lift crew ready.';
    return r.objective;
  }
  describe(s, r = this.room) {
    if (s.availableAfterSolved && !this.done(r)) return s.lockedText;
    if (s.kind === 'device' && this.done(r)) return r.puzzle.resolution;
    if (this.used(s.id) || (s.itemId && this.found(s.itemId))) return s.afterText || s.activationText || s.description;
    return s.description;
  }
  // One recommendation at a time, independent of the route taken on the colony map.
  next(selected, held) {
    const r = this.room;
    const fit = r.hotspots.find(s => s.id === r.activationId && !this.used(s.id));
    const travel = (to,guide) => ({
      action:'travel', to, guide, label:'Go to ' + roomBy(to).title,
      target:r.hotspots.find(s => s.targetRoomId === to)?.id
    });
    const inspect = (s,guide) => ({
      action:'inspect', target:s.id, guide,
      label: s.kind === 'character' ? 'Talk to ' + s.title : 'Check ' + s.title.toLowerCase()
    });
    if (held && (fit?.requiredItemId !== held || !this.crewReady))
      return {action:'away',label:'Put away ' + itemBy(held).name.toLowerCase(),guide:'You can keep this in your kit for later.'};
    if (selected?.itemId && !this.found(selected.itemId) && !this.locked(selected))
      return {action:'take',target:selected.id,label:'Take ' + itemBy(selected.itemId).name.toLowerCase()};
    if (this.complete) return {action:'finale',label:'Replay the ending',guide:story.completeDialogue};
    if (r.puzzle && !this.done() && this.crewReady) {
      if (fit) {
        const id = fit.requiredItemId, name = itemBy(id).name.toLowerCase();
        if (this.found(id)) return {action:'fit',label:'Use ' + name,target:fit.id,guide:`Fit the ${name} to the ${fit.title.toLowerCase()}.`};
        const source = rooms.find(x => x.hotspots.some(s => s.itemId === id));
        if (source !== r) return travel(source.id,`Get the ${name} from the ${source.title} first.`);
        return inspect(r.hotspots.find(s => s.itemId === id),'Find the light reel in the orange case.');
      }
      const target = device(r);
      if (selected === target) return {action:'answer',label:r.puzzle.actionLabel,guide:r.puzzle.question};
      return inspect(target,`Check the ${target.title.toLowerCase()} to see what it needs.`);
    }
    const pickup = r.hotspots.find(s => s.itemId && !this.found(s.itemId) && !this.locked(s));
    if (pickup) return inspect(pickup,r.pickupHint || 'Check the orange case for the spare coil.');
    if (this.open(roomBy('relay')) && !this.used('tess')) {
      if (r.id !== 'relay') return travel('relay',this.found('coil') ? 'Bring the spare coil to Tess.' : 'Follow the tyre tracks to the rover who called us.');
      if (this.found('coil')) return {action:'fit',target:'tess',label:'Repair Tess’s radio',guide:'Give Tess the copper coil.'};
      if (!this.seen('tess')) return inspect(fit,'Find out why the rover went silent.');
      return travel('tram','Tess needs a spare coil from the Tram Stop.');
    }
    if (this.open(roomBy('lift')) && !this.used('nia')) {
      const hasPlans = this.found('plans');
      if (!this.seen('nia') || hasPlans) {
        if (r.id !== 'lift') return travel('lift',hasPlans ? 'Bring Nia her orchard plans.' : 'Answer the call from the school below us.');
        if (hasPlans) return {action:'fit',target:'nia',label:'Give Nia the plans',guide:'Send the drawing of the orchard to Nia.'};
        return inspect(fit,'Ask Nia about her promise.');
      }
      if (this.open(roomBy('depot'))) return travel('depot','Collect Nia’s orchard plans at the Supply Depot.');
    }
    const next = systems.find(x => this.open(x) && !this.done(x));
    return travel(next.id,{
      landing:'The tracks lead to a relay hut beyond the dark pad. Light the way.',
      greenhouse:'Warm a bed of soil for the school’s fruit trees.',
      habitat:'Fix the wall to open the case with the sun key.',
      solar:'Use the sun key and restore power to the School Lift.',
      research:'Fix the lab floor to reach the controls for the pumps and lift.',
      depot:'Load the lift to get Nia’s plans.',
      reservoir:'The orchard needs water. Stop the leak in the tank.',
      dome:'Tess has the lift brake. Build a fence for Grandad’s tree.'
    }[next.id]);
  }
}

// Targets and common misconceptions, in tenths. Check decimal fractions by cross multiplication.
const targets = {
  landing:[200,240,'That counts the squares inside. The cable follows the outside edge.'],
  greenhouse:[150,160,'That’s the distance around the bed. Count the squares inside.'],
  habitat:[60,540,'Divide the area into three equal rows to find their length.'],
  solar:[200,400,'That coats both panels. What is half of the rectangle?'],
  research:[290,350,'The lift must stay open. Subtract the striped corner.'],
  reservoir:[314,785,'That’s the area on top. Multiply 10 by 3.14 to find the distance around the edge.'],
  depot:[360,120,'That fills one layer. The bay is three layers high.']
};

export function check(r, value, plan) {
  if (r.id === 'dome') {
    const {w,h} = plan, area = w*h, extra = 2*(w+h)-20;
    if (area !== 24) return `Your plot covers ${area} m². We need exactly 24 m².`;
    return extra>0 ? `The area is right! You need ${extra} m more fence. Try making the long sides shorter.` : '';
  }
  const unit = r.puzzle.units;
  const input = value.trim().toLowerCase().replace(/^x\s*=\s*/,'').replace(',','.').replace(/m\^?2$/,'m²').replace(/m\^?3$/,'m³');
  const number = input.endsWith(unit) ? input.slice(0,-unit.length).trim() : input;
  const parts = number.split('/').map(x=>x.trim());
  const invalid = 'Enter a number. We’ve added the unit (' + unit + ') for you.';
  if (number.length>16 || parts.length>2 || parts.some(x=>! /^(?:\d+\.?\d*|\.\d+)$/.test(x))) return invalid;
  const decimal = text => [BigInt(text.replace('.','')),10n ** BigInt(text.split('.')[1]?.length || 0)];
  const [a,b] = decimal(parts[0]), [c,d] = decimal(parts[1] ?? '1');
  if (!c) return invalid;
  const [goal,trap,feedback] = targets[r.id];
  const n = a*d*10n, base = b*c;
  if (n === BigInt(goal)*base) return '';
  if (n === BigInt(trap)*base) return feedback;
  return n < BigInt(goal)*base ? 'Try a larger number. Did you count every part?' : 'Try a smaller number. Check the drawing or tap Ask Pip.';
}
