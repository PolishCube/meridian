// One tick is always one unit. Never draw a guessed number of ticks in an unknown group.
const ticks = (count, kind) => `<i class="${kind}"></i>`.repeat(count);
const value = n => n ?? '?';
const row = (...parts) => `<div class="measure-row">${parts.map(part => `<span>${part}</span>`).join('')}</div>`;
const track = (marks, type = '') => `<div class="track ${type}">${marks}</div>`;
const block = n => `<b class="module">${value(n)}</b>`;
const plus = '<span class="operator">+</span>';

// The room itself carries the clues, even before the player has opened a device.
// These screens sit behind the normal clickable markers.
export function roomGauges(id, answer) {
  switch (id) {
    case 'docking-bay':
      return `<div class="door-gauge">${ticks(answer === null ? 3 : 8,'fixed')}${ticks(answer === null ? 5 : 0,'empty')}</div>`;
    case 'coolant-lab':
      return '<span class="blue-plate">5 L</span><span class="amber-plate">3 L</span>';
    case 'shield-workshop': {
      const tray = answer === null ? '' : `<div class="loaded-tray">${ticks(answer,'cell')}</div>`;
      return `<div class="cell-rack">${answer === null ? ticks(12,'cell') : ''}</div>${tray.repeat(3)}`;
    }
    case 'signal-array':
      return `<div class="receiver-gauge">${ticks(2,'fixed')}${ticks(12,'stock')}</div>`;
    case 'cargo-hold':
      return `<span class="manifest-total">15</span><span class="locker-pair">${block(answer)}${block(answer === null ? '? + 1' : answer + 1)}</span>`;
    case 'reactor-core': {
      const unit = block(answer);
      return `<span class="left-plate">${unit} + ${unit} + 2</span><span class="right-plate">${unit} + 11</span>`;
    }
    default: return '';
  }
}

// A fixed-size strip makes the goal countable even when a trial goes past it.
function fill(n, limit) {
  const used = Math.min(n ?? 0, limit);
  return ticks(used,'trial') + ticks(limit - used,'empty');
}
function door(n) {
  return row('<strong>3 lit</strong>', `+ <b>${value(n)} ${n === 1 ? 'click' : 'clicks'}</b>`, '8 to open') +
    track(ticks(3,'fixed') + fill(n,5), 'marks');
}
function tanks(n) {
  return row('<b class="water">5 L left</b>', '<strong>3 L sent</strong>') +
    track(ticks(5,'water') + ticks(3,'fixed'), 'litres') +
    row(`At the start <b>${value(n)} L</b>`) + track(fill(n,8), 'litres');
}

// When a value is too large for a tray, keep the exact numeral and omit the miniatures.
function group(n, type, label = '', extra = 0) {
  const count = n === null ? (extra ? '? + 1' : '?') : n + extra;
  const marks = n !== null && n + extra <= 10
    ? track(ticks(n,'trial') + ticks(extra,'fixed'), type) : '';
  return `<div class="unit-group"><span>${label} <b>${count}</b></span>${marks}</div>`;
}
function trays(n) {
  const used = 3 * (n ?? 0);
  const spare = Math.max(0,12 - used);
  const tray = group(n,'cells');
  return row('<strong>12 batteries</strong>', n === null ? '3 equal trays' :
    used > 12 ? `${used-12} too many` : `${spare} left`) +
    track(ticks(spare,'fixed') + ticks(12-spare,'empty'),'cells') +
    `<div class="unit-groups trays">${tray}${tray}${tray}</div>`;
}
// Reserve the fixed flashes or extra locker unit. Partition the rest into two
// matching groups and leave any unused positions outlined.
function paired(n, capacity) {
  if (n === null) return ticks(capacity,'stock');
  const size = Math.min(n,capacity/2);
  return ticks(size,'trial') + ticks(size,'trial second') + ticks(capacity-2*size,'empty');
}
function signal(n) {
  const burst = group(n,'lights');
  return row('<strong>14 flashes</strong>', '2 equal groups') +
    track(ticks(2,'fixed') + paired(n,12),'lights') +
    `<div class="unit-groups"><div class="prefix"><span><strong>2</strong> start</span>${track(ticks(2,'fixed'),'lights')}</div>${plus}${burst}${plus}${burst}</div>`;
}
function lockers(n) {
  return row('Both lockers', '<strong>Total 15</strong>') +
    track(paired(n,14) + ticks(1,'fixed'),'lights') +
    `<div class="unit-groups">${group(n,'lights','Lumen')}${plus}${group(n,'lights','Next',1)}</div>`;
}
function power(n) {
  // Both sides use the same scale. Switch to continuous bars above 32 units.
  const scale = Math.max(22,2 * (n ?? 0) + 2);
  const side = (label, modules, fixed) => {
    const total = (n ?? 0) * modules + fixed;
    const bar = scale > 32
      ? `<div class="power-bar" style="width:${100 * total / scale}%"></div>`
      : `<div class="track power" style="--scale:${scale}">${ticks(n ?? 0,'trial')}${modules === 2 ? ticks(n ?? 0,'trial second') : ''}${ticks(fixed,'fixed')}</div>`;
    const terms = (block(n) + ' + ').repeat(modules) + `<strong>${fixed}</strong>`;
    return row(label,terms,n === null ? '' : `${total} units`) + bar;
  };
  return side('Left',2,2) + side('Right',1,11);
}

const instruments = {
  'docking-bay': door,
  'coolant-lab': tanks,
  'shield-workshop': trays,
  'signal-array': signal,
  'cargo-hold': lockers,
  'reactor-core': power
};

export function numberDisplay(room, n = null) {
  return instruments[room.id](n);
}
