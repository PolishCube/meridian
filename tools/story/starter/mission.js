import { rooms } from './story.js';

export const saveKey = 'meridian.class-photo.v1';
export const systems = rooms;
export const byId = id => rooms.find(room => room.id === id);
export const open = (room, state) => room.needs.every(id => state.solved.includes(id));
export const nextRoom = state => rooms.find(r => !state.solved.includes(r.id) && open(r, state));

// The game and the recording planner use the same exact strings.
export function guidance(room) {
  return {
    check:'Check ' + room.device.toLowerCase(),
    travel:'Go to ' + room.title,
    ending:'Replay the ending',
    retry:room.puzzle.feedback || 'Try again. Ask Pip for a hint.',
    ...(room.tool && {
      case:'Check the case',
      take:'Take ' + room.tool.name.toLowerCase(),
      fit:'Fit ' + room.tool.name.toLowerCase()
    })
  };
}

export function fresh() {
  return {
    room: rooms[0].id, intro: false, solved: [], found: [], used: [], seen: [],
    muted: false, labels: true, narration: true,
    motion: !matchMedia('(prefers-reduced-motion: reduce)').matches
  };
}

export function load() {
  const state = fresh();
  let data;
  try { data = JSON.parse(localStorage.getItem(saveKey)); } catch { return state; }
  if (!data || !Array.isArray(data.solved)) return state;
  for (const key of ['intro','muted','labels','narration','motion']) {
    if (typeof data[key] === 'boolean') state[key] = data[key];
  }
  // Solves are saved in play order. Ignore stale IDs and gates after a rewrite.
  for (const id of data.solved) {
    const r = byId(id);
    if (r && open(r, state) && !state.solved.includes(id)) state.solved.push(id);
  }
  for (const r of rooms.filter(r => open(r, state))) {
    const has = key => Array.isArray(data[key]) && data[key].includes(r.id);
    if (has('seen')) state.seen.push(r.id);
    if (r.tool && (has('found') || has('solved'))) {
      state.found.push(r.id);
      if (has('used') || has('solved')) state.used.push(r.id);
    }
  }
  if (byId(data.room) && open(byId(data.room), state)) state.room = data.room;
  return state;
}

// Keep typed decimals exact. A rounded near miss must not count as a match.
export function correct(puzzle, input) {
  if (puzzle.choices) return input === puzzle.answer;
  const decimal = String(input).trim().replace(',', '.').replace('−','-');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(decimal)) return false;
  const [whole, fraction = ''] = decimal.replace(/^[+-]/,'').split('.');
  const digits = (whole.replace(/^0+/,'') || '0') + ('.' + fraction).replace(/0+$/,'').replace(/\.$/,'');
  return (decimal.startsWith('-') && digits !== '0' ? '-' : '') + digits === String(puzzle.answer);
}
