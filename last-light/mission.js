import story from './story.js';

export {story};
export const rooms = story.rooms;
export const systems = rooms.filter(r => r.puzzle);
export const roomBy = id => rooms.find(r => r.id === id);
export const itemBy = id => story.items.find(i => i.id === id);
export const device = r => r.hotspots.find(s => s.kind === 'device');
export const clues = r => r.hotspots.filter(s => s.kind === 'detail');
export const saveKey = 'meridian.the-last-light.v1';

export function fresh() {
  return {
    room: rooms[0].id, solved: [], seen: [], found: [], used: [], visited: [rooms[0].id],
    drafts: {}, hints: {}, intro: false, labels: true, muted:false, narration:true, motion: !matchMedia('(prefers-reduced-motion: reduce)').matches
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
  helping(id) { return id === 'mike' ? this.seen(id) : this.used(id); }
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
    else if (this.used(r.activationId) || (r.id === 'lookout' && this.helping('mike'))) stage = 'ready';
    else if (r.hotspots.some(s => s.itemId && this.found(s.itemId))) stage = 'empty';
    return stage;
  }
  objective(r = this.room) {
    if (this.done(r)) return 'Puzzle solved';
    if (r.id === 'galley') {
      if (this.helping('rae')) return 'Rae is steering.';
      if (this.found('inhaler')) return 'Give Rae her inhaler.';
      if (this.seen('rae')) return 'Find Rae’s inhaler.';
    }
    if (r.id === 'med-bay' && this.found('inhaler')) return this.used('rae') ? 'Rae has her inhaler.' : 'Take the inhaler to Rae.';
    if (r.id === 'lookout' && this.helping('mike')) return this.complete ? 'Mike is resting.' : 'Mike is watching the light.';
    if (r.id === 'reactor-core' && !r.puzzle.requiredCrew.every(id => this.helping(id))) return 'Get help from Mike and Rae.';
    return r.objective;
  }
  describe(s, r = this.room) {
    if (s.availableAfterSolved && !this.done(r)) return s.lockedText;
    if (s.kind === 'device' && this.done(r)) return r.puzzle.resolution;
    if (this.used(s.id) || (s.itemId && this.found(s.itemId))) return s.afterText || s.activationText || s.description;
    return s.description;
  }
  // One recommendation at a time, independent of the route taken on the deck map.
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
    if (this.complete) return {action:'finale',label:'Read flight record',guide:story.completeDialogue};
    if (r.puzzle && !this.done() && this.crewReady) {
      if (fit) {
        const id = fit.requiredItemId, name = itemBy(id).name.toLowerCase();
        if (this.found(id)) return {action:'fit',label:'Use ' + name,target:fit.id,guide:`Use the ${name} on the ${fit.title.toLowerCase()}.`};
        const source = rooms.find(x => x.hotspots.some(s => s.itemId === id));
        if (source !== r) return travel(source.id,`Get the ${name} from the ${source.title} first.`);
        return inspect(r.hotspots.find(s => s.itemId === id),'Find the red tool in the toolkit.');
      }
      const target = device(r);
      if (selected === target) return {action:'answer',label:r.puzzle.actionLabel,guide:r.puzzle.question};
      return inspect(target,`Check the ${target.title.toLowerCase()} to start the puzzle.`);
    }
    const pickup = r.hotspots.find(s => s.itemId && !this.found(s.itemId) && !this.locked(s));
    if (pickup) return inspect(pickup,r.pickupHint || 'Look for the little yellow star on Rae’s inhaler.');
    const mike = this.open(roomBy('lookout')) && !this.helping('mike');
    const rae = !this.helping('rae');
    if (mike && r.id === 'lookout') return inspect(r.hotspots[0],'Ask Mike to watch the light through his telescope.');
    if (rae && r.id === 'galley') {
      if (this.found('inhaler')) return {action:'fit',target:'rae',label:'Give Rae her inhaler',guide:'Rae needs her inhaler before she can steer.'};
      if (!this.seen('rae')) return inspect(fit, this.helping('mike') ? 'Tell Rae her brother is safe. Find out how you can help.' : 'Ask the pilot how you can help.');
      return travel('med-bay','Look for Rae’s blue inhaler in the cabinet in Med Bay.');
    }
    if (mike && !(rae && this.found('inhaler'))) return travel('lookout','Ask Mike to watch the blinking light.');
    if (rae) return travel('galley',this.found('inhaler') ? 'Take the blue inhaler to Rae.' : 'Rae can steer the ship. Talk to her in the Galley.');
    const next = systems.find(x => this.open(x) && !this.done(x));
    const guides = {
      'docking-bay':'Turn the crank in the Docking Bay to open Mike’s door.',
      'coolant-lab':'Start the pump. Warm liquid will melt the ice on the radio cable.',
      'shield-workshop':'Use the brass key to open the battery rack and power the radio.',
      'signal-array':'Mike heard a voice! Tune the radio to find out who’s calling.',
      'cargo-hold':'The ship says Lumen is back. Check the lockers in the Cargo Hold.',
      'reactor-core':'Mike can see Lumen. Rae is steering. Take the cable to the winch.'
    };
    return travel(next.id,guides[next.id]);
  }
}

export function reading(id, n) {
  const gap = (actual,goal) => actual === goal ? ' · Match' :
    actual < goal ? ` · ${goal-actual} short` : ` · ${actual-goal} over`;
  const left = 2*n + 2, right = n + 11;
  return {
    'docking-bay': `3 + ${n} = ${3+n} marks` + gap(3+n,8),
    'coolant-lab': n < 3 ? 'Need at least 3 L to send.' : `${n} − 3 = ${n-3} L left` + gap(n-3,5),
    'shield-workshop': `3 × ${n} = ${3*n} batteries` + gap(3*n,12),
    'signal-array': `2 × ${n} + 2 = ${2*n+2}` + gap(2*n+2,14),
    'cargo-hold': `${n} + ${n+1} = ${2*n+1}` + gap(2*n+1,15),
    'reactor-core': `Left ${left} · Right ${right}` + (left === right ? ' · Balanced' : ` · ${Math.abs(left-right)} apart`)
  }[id];
}

// The counter, the + / − buttons and the answer check all read the same number.
// Keep fractions exact, including x = 12/3. Only small whole numbers fit the instruments.
function wholeNumber(input) {
  const value = input.trim().replace(/^x\s*=\s*/i,'').replaceAll('−','-').replace(',','.');
  const fraction = value.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
  const number = value.match(/^([+-]?\d+)(?:\.0*)?$/);
  if (!fraction && !number) return null;
  const top = BigInt((fraction || number)[1]);
  const bottom = fraction ? BigInt(fraction[2]) : 1n;
  if (!bottom || top % bottom) return null;
  return top / bottom;
}

export function trialNumber(input) {
  const n = wholeNumber(input);
  return n !== null && n >= 0n && n <= 9999n ? Number(n) : null;
}

export function matches(input, solution) {
  const n = wholeNumber(input);
  return n !== null && n === wholeNumber(solution);
}
