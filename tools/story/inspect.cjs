// Story and mission data are local, trusted ES modules. Do not load game.js in Node.
const fs = require('node:fs');
const path = require('node:path');
const {directory, keyOf, list, read, validId, samples, html} = require('./files.cjs');

const words = v => typeof v === 'string' && !!v.trim();
const array = v => Array.isArray(v) ? v : [];

// Follow local module imports without executing the browser entry point.
function imports(root, assets) {
  for (const file of assets) {
    if (!file.endsWith('.js')) continue;
    const code = read(path.join(root,file));
    const local = /^\s*(?:import|export)\s+(?:(?:[\w*,\s]+)?(?:\{[^}]*\})?\s*from\s*)?['"](\.{1,2}\/[^'"]+\.js)['"]/gm;
    for (const [,spec] of code.matchAll(local)) {
      const dep = path.posix.join(path.posix.dirname(file),spec);
      if (!dep.startsWith('../')) assets.add(dep);
    }
  }
}

function route(rooms, errors) {
  const visited = new Set(), steps = [];
  while (visited.size < rooms.length) {
    const waiting = rooms.filter(r => !visited.has(r.id));
    const ready = waiting.filter(r => r.needs.every(id => visited.has(id)));
    if (!ready.length) {
      if (waiting.length) errors.push('Unreachable rooms (cycle or blocked prerequisite): ' +
        waiting.map(r => r.id + ' needs ' + r.needs.filter(id => !visited.has(id)).join(' + ')).join(', '));
      break;
    }
    steps.push(ready.map(r => r.id));
    for (const r of ready) visited.add(r.id);
  }
  return steps;
}

function checkPuzzle(p, id, error) {
  if (!words(p?.question)) error(id + ': missing puzzle.question');
  if (p?.feedback !== undefined && !words(p.feedback)) error(id + ': feedback must be a non-empty string');
  if (!array(p?.hints).length || !p.hints.every(words)) error(id + ': provide at least one non-empty hint');
  if (p?.choices !== undefined) {
    const choices = array(p.choices);
    if (choices.length < 2 || !choices.every(words) || new Set(choices.map(c => c.trim())).size !== choices.length)
      error(id + ': choices must be distinct, non-empty strings');
    if (!choices.includes(p.answer)) error(id + ': answer must match one of the choices exactly');
  } else if (!Number.isFinite(p?.answer) || Math.abs(p.answer) > Number.MAX_SAFE_INTEGER || /e/i.test(String(p.answer))) {
    error(id + ': answer must be a finite, ordinary decimal number or provide choices');
  }
}

function inspect(root, slug, release = false) {
  const dir = directory(root,slug);
  const storyFile = path.join(dir,'story.js');
  if (!fs.existsSync(storyFile)) throw Error(slug + '/story.js is missing.');
  const mod = require(storyFile);
  const story = mod.default || mod, starter = !!story.meta, legacy = !!mod.default;
  const source = array(story.rooms);
  const errors = [], notes = [], lines = [], rooms = [], assets = new Set();
  const error = msg => errors.push(msg);
  const page = read(path.join(dir,'index.html'));
  const title = story.meta?.title || story.tagline || story.title || page.match(/class="brand">([^<]+)/)?.[1] || slug;
  const topic = story.meta?.topic;
  const key = keyOf(root,slug);
  const recordings = require(path.join(root,'shared','recordings.js')).recordings;
  const requireText = (obj, keys, label) => {
    for (const k of keys) if (!words(obj?.[k])) error(`${label}: missing ${k}`);
  };
  function line(at, speaker, text) {
    if (!words(text)) return;
    const clip = recordings.get(text);
    if (clip) assets.add('shared/voices/' + clip);
    lines.push({at, speaker:speaker || 'Narrator', text, clip:clip || null});
  }
  function picture(name, at, shared = false) {
    if (!validId(name)) return error(at + ': invalid image name ' + String(name));
    assets.add((shared ? 'shared' : slug) + '/art/' + name + '.webp');
  }
  const face = (speaker, at) => {
    if (words(speaker)) picture(speaker.toLowerCase(),at,true);
  };
  if (!source.length || source.some(r => !r || typeof r !== 'object')) throw Error('Expected a non-empty rooms array in ' + slug + '/story.js.');
  if (!key) error('mission.js needs a literal key or saveKey.');
  else {
    for (const other of list(root)) if (other !== slug && keyOf(root,other) === key)
      error(`Save key ${key} also belongs to ${other}.`);
    if (starter && key !== `meridian.${slug}.v1`) error('Save key must match the new story slug.');
  }
  for (const file of ['index.html','mission.js','game.js','story.js','style.css','cover.webp'])
    assets.add(slug + '/' + file);
  imports(root,assets);
  if (starter) {
    requireText(story.meta,['title','topic','description','coverAlt'],'meta');
    if (!page.includes('<div class="brand">' + html(String(title)) + '</div>')) error('Update the story title in index.html.');
    if (!page.includes('data-effects="../forgotten-colony/audio"')) error('Set the shared effect directory in index.html.');
    for (const name of ['ambience','inspect','tool','travel','retry','restored']) assets.add('forgotten-colony/audio/' + name + '.wav');
    if (story.meta.sample !== false) (release ? errors : notes).push('Example content enabled. Replace the sample and set meta.sample to false.');
    if (release) {
      for (const [file,original] of Object.entries(samples)) {
        const target = path.join(dir,file);
        if (fs.existsSync(target) && fs.readFileSync(target).equals(fs.readFileSync(path.join(root,'forgotten-colony',original))))
          error('Replace or remove the example artwork in ' + file);
      }
    }
  } else notes.push('Custom game. Checks cover story data and declared assets. Verify custom puzzles, film, game logic and dynamic lines separately.');

  const shots = story.shots ?? (Array.isArray(story.opening) ? story.opening : undefined);
  if ((starter || shots !== undefined) && !array(shots).length) error('Expected at least one opening shot.');
  for (const [i, shot] of array(shots).entries()) {
    const at = 'intro ' + (i+1);
    if (array(shot).length !== 4 || !shot.every(words)) { error(at + ': expected [place, speaker, line, image]'); continue; }
    const [place,speaker,text,image] = shot;
    if (starter && /<[a-z!/]/i.test(place + ' ' + text)) error(at + ': use plain text in the film.');
    picture(image,at);
    face(speaker,at);
    line(at,speaker,text);
  }
  const ids = new Set(), spots = new Map(), items = new Map(), gear = new Map();
  for (const item of array(story.items)) {
    if (!validId(item?.id) || items.has(item.id)) { error('Invalid or duplicate item ID ' + item?.id); continue; }
    items.set(item.id,item);
    picture(item.icon,item.id,true);
  }
  for (const r of source) {
    if (!validId(r.id) || ids.has(r.id)) error('Invalid or duplicate room ID ' + r.id);
    ids.add(r.id);
    for (const h of array(r.hotspots)) {
      if (!validId(h?.id) || spots.has(h.id)) { error(r.id + ': invalid or duplicate hotspot ID ' + h?.id); continue; }
      spots.set(h.id,{spot:h,room:r});
    }
    if (r.gear) {
      if (!validId(r.gear.id) || gear.has(r.gear.id)) error(r.id + ': invalid or duplicate gear ID');
      gear.set(r.gear.id,r);
      picture(r.gear.icon || r.gear.id,r.id,true);
    }
  }
  for (const item of items.values()) {
    if (legacy) {
      const found = [...spots.values()].find(({spot}) => spot.itemId === item.id);
      if (!found) error('No pickup provides ' + item.id);
    } else if (!ids.has(item.from)) error(item.id + ': unknown source room ' + item.from);
  }
  for (const r of gear.values()) if (!ids.has(r.gear.use)) error(r.id + ': unknown gear destination ' + r.gear.use);

  // Combine map gates with dependencies implied by item hand-offs and crew.
  for (const r of source) {
    const id = r.id, gates = legacy ? r.requiredRooms : r.needs;
    if (!Array.isArray(gates)) error(id + ': missing prerequisite array');
    const needs = new Set(array(gates));
    if (array(gates).length !== needs.size) error(id + ': duplicate prerequisite');
    if (r === source[0] && needs.size) error(id + ': starting room must be unlocked');
    const markers = [];
    function mark(label, coords) {
      const [x,y,w,h] = array(coords);
      if (array(coords).length !== 4 || !coords.every(Number.isFinite) || w <= 0 || h <= 0 ||
          x < w/2 || x+w/2 > 800 || y < h/2 || y+h/2 > 440) {
        error(id + ': ' + label + ' needs a positive rectangle inside 800 × 440');
      } else markers.push({label,at:coords});
    }
    requireText(r,['title'],id);
    picture(id,id);
    if (r.after !== undefined) picture(r.after,id);
    let answer = r.puzzle?.answer ?? r.puzzle?.solution;
    if (legacy) {
      requireText(r,['objective','entryDialogue'],id);
      line(id + ' · arrival',r.entrySpeaker || 'Pip',r.entryDialogue);
      if (r.activationId && spots.get(r.activationId)?.room !== r) error(id + ': missing activation hotspot ' + r.activationId);
      if (r.puzzle && !array(r.hotspots).some(h => h?.kind === 'device')) error(id + ': puzzle has no device');
      for (const h of array(r.hotspots).filter(Boolean)) {
        mark(h.title,[h.x+h.width/2,h.y+h.height/2,h.width,h.height]);
        if (h.kind === 'exit' && !ids.has(h.targetRoomId)) error(id + ': invalid exit ' + h.targetRoomId);
        for (const item of [h.itemId,h.requiredItemId]) if (item && !items.has(item)) error(id + ': unknown item ' + item);
        if (h.requiredItemId) {
          const pickup = [...spots.values()].find(({spot}) => spot.itemId === h.requiredItemId);
          if (pickup?.spot.availableAfterSolved) needs.add(pickup.room.id);
          else for (const gate of array(pickup?.room.requiredRooms)) needs.add(gate);
        }
        if (h.kind !== 'exit') line(id + ' · ' + h.title,h.kind === 'character' ? h.title : 'Pip',h.description);
      }
      for (const who of array(r.puzzle?.requiredCrew)) {
        const crew = spots.get(who);
        if (crew?.spot.kind !== 'character') error(id + ': missing crew member ' + who);
        else needs.add(crew.room.id);
      }
      if (r.puzzle) requireText(r.puzzle,['question','solution','actionLabel'],id);
    } else {
      requireText(r,['goal','speaker','line','result'],id);
      if (!words(r.device) && !words(r.friend)) error(id + ': missing device or friend');
      if (!words(r.clue?.[0]) || !words(r.clue?.[1]) || !Array.isArray(r.clue)) error(id + ': missing clue name or text');
      face(r.speaker,id);
      line(id + ' · arrival',r.speaker,r.line);
      line(id + ' · clue',r.moth ? r.speaker : 'Pip',r.clue?.[1]);
      line(id + ' · scan','Lumen',r.scan);
      if (r.gear) line(id + ' · gear','Pip',r.gear.detail);
      if (starter || r.station) {
        mark(r.device,starter ? r.at : r.station);
        mark(r.clue?.[0],starter ? r.clue?.[2] : r.clueAt);
      }
      if (r.gear?.at) mark(r.gear.name,r.gear.at);
      if (r.part && story.items) {
        const item = items.get(r.part);
        if (!item) error(id + ': unknown part ' + r.part);
        else if (item.from !== id) needs.add(item.from);
      }
      for (const from of gear.values()) {
        if (from.gear.use === id && from !== r) needs.add(from.id);
      }
      if (starter) {
        requireText(r,['action'],id);
        if (r.tool) {
          requireText(r.tool,['name','icon'],id);
          mark(r.tool.name,r.tool.at);
          picture(r.tool.icon,id,true);
        }
        checkPuzzle(r.puzzle,id,error);
      }
      if (r.rows) {
        const rows = array(r.rows);
        if (rows.length !== 2 || rows.some(row => array(row).length !== 3 || !row.every(Number.isInteger))) {
          error(id + ': expected two equation rows of three integers');
        } else {
          const [[a,b,c],[d,e,f]] = rows, det = a*e-b*d;
          const x = (c*e-b*f)/det, y = (a*f-c*d)/det;
          if (!det || ![x,y].every(n => Number.isInteger(n) && n >= 0 && n <= 10))
            error(id + ': equations need one solution reachable on the 0–10 dials');
          else answer = `x = ${x}, y = ${y}`;
        }
      }
    }
    for (const gate of needs) if (!ids.has(gate)) error(id + ': unknown prerequisite ' + gate);
    const question = r.puzzle?.question ?? r.task;
    line(id + ' · question','Pip',question);
    line(id + ' · retry','Pip',r.puzzle?.feedback);
    for (const choice of array(r.puzzle?.choices)) line(id + ' · option','Pip',choice);
    for (const hint of array(r.puzzle?.hints ?? r.hints ?? r.steps)) line(id + ' · hint','Pip',Array.isArray(hint) ? hint[1] : hint);
    line(id + ' · result',r.speaker || r.puzzle?.reactionSpeaker || 'Pip',r.result || r.puzzle?.companionReaction);
    rooms.push({id, title:r.title, goal:r.goal || r.objective, needs:[...needs], markers, after:r.after,
      device:r.device || r.friend, clue:r.clue?.[0], question, answer});
  }
  const steps = route(rooms, errors);
  if (starter) {
    requireText(story.ending,['title','line','art','speaker'],'ending');
    picture(story.ending?.art,'ending');
  }
  const closingVoice = story.ending?.speaker || (['night-bloom','sky-post','sun-kite'].includes(slug) ? 'Nia' : undefined);
  line('ending',closingVoice,story.finale || story.ending?.line || story.ending);
  for (const reply of array(story.replies)) line('reply', 'Nia', reply?.[1]);

  const menu = read(path.join(root,'index.html')), progress = read(path.join(root,'menu.js'));
  const card = menu.match(new RegExp(`<a [^>]*href="\\./${slug}/"[^>]*>`))?.[0];
  const cardId = card?.match(/id="([^"]+)"/)?.[1];
  const registered = !!cardId && progress.includes(`./${slug}/mission.js`) &&
    (progress.includes(`progress('${cardId}'`) || progress.includes(`progress("${cardId}"`));
  const cache = release ? read(path.join(root,'assets.js')) : '';
  if (release) {
    if (!registered) error('Missing story card or progress wiring in index.html and menu.js.');
    if (!cache.includes(`"./${slug}/"`)) error('Missing offline route. Check tools/release.cjs and regenerate assets.js.');
  }
  for (const file of assets) {
    const stat = fs.statSync(path.join(root,file),{throwIfNoEntry:false});
    if (!stat?.isFile() || !stat.size || !fs.readdirSync(path.dirname(path.join(root,file))).includes(path.basename(file)))
      error('Missing, empty or wrong case: ' + file);
    else if (release && !cache.includes(`"./${file}"`)) error('Not in assets.js: ' + file);
  }
  return {slug,title,topic,meta:story.meta,format:starter?'starter':legacy?'hotspots':'rooms',key,
    registered,steps,rooms,assets:[...assets],lines,errors,notes};
}

module.exports = {inspect};
