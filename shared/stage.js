export const $ = selector => document.querySelector(selector);
export const icon = name => `<svg aria-hidden="true" class="i"><use href="#${name}"/></svg>`;
export const art = name => `<img src="../shared/art/${name}.webp" alt="" draggable="false">`;
export const still = name => `<img src="./art/${name}.webp" alt="" draggable="false">`;

// Most repairs change the lights and equipment indicators in the scene.
// Some also reveal a new view, including opened doors and the orchard.
function picture(id, stage) {
  if (stage === 'done' || stage === 'taken') {
    if (id === 'dome') return 'orchard';
    if (id === 'crossing') return 'reunion';
    if (stage === 'taken' && (id === 'bell' || id === 'gate')) return id + '-empty';
    if (['docking-bay', 'habitat', 'gate'].includes(id)) return id + '-open';
    if (['coolant-lab', 'cargo-hold', 'landing', 'greenhouse', 'research', 'depot',
         'pier', 'bell', 'post', 'kelp', 'mill', 'chart', 'reef', 'trench'].includes(id)) return id + '-done';
  }
  if (id === 'docking-bay') {
    if (stage === 'start') return 'docking-bay-closed';
    if (stage === 'empty') return 'docking-bay-unlocked';
  }
  if (id === 'landing' || id === 'pier') {
    if (stage === 'open') return id + '-open';
    if (stage === 'empty' || stage === 'ready') return id + '-empty';
  }
  if (stage === 'empty' && (id === 'med-bay' || id === 'tram')) return id + '-empty';
  return id;
}

export function thumbnail(room, stage) {
  return still(picture(room.id, stage));
}

// Leave the last decoded scene in place during travel. Discard late decodes
// when the player has already moved to another room or opened a workbench.
let pending;
export function showRoom(room, stage, markers) {
  const scene = $('#scene');
  if (!$('#markers')) scene.innerHTML = '<div id="markers"></div>';
  $('#markers').innerHTML = markers;
  scene.dataset.room = room.id;
  scene.dataset.stage = stage;
  const src = './art/' + picture(room.id, stage) + '.webp';
  const current = scene.querySelector('.background');
  if (current?.getAttribute('src') === src) {
    pending = null;
    return;
  }
  if (pending?.getAttribute('src') === src) return;
  const image = new Image();
  pending = image;
  image.alt = room.title;
  image.className = 'background';
  image.src = src;
  function display() {
    if (pending !== image) return;
    pending = null;
    if (!$('#markers')) return;
    if (current?.isConnected) current.replaceWith(image);
    else scene.prepend(image);
  }
  image.decode().then(display, () => {
    if (image.naturalWidth) display();
    else if (pending === image) pending = null;
  });
}
