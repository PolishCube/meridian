const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');

const read = file => fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const validId = id => typeof id === 'string' && /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id);
const html = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

// Only accept files under the selected root. Check parent junctions before writing.
function local(root,relative) {
  const file = path.resolve(root,relative);
  if (!file.startsWith(root + path.sep)) throw Error('Invalid media path ' + relative);
  for (let p=file; p!==root; p=path.dirname(p)) {
    if (fs.lstatSync(p,{throwIfNoEntry:false})?.isSymbolicLink()) throw Error('Refusing linked path ' + p);
  }
  return file;
}
function write(root,relative,data) {
  const file = local(root,relative);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  fs.writeFileSync(file,data);
}

function directory(root, slug) {
  if (!validId(slug) || /^(con|prn|aux|nul|com\d|lpt\d|tools|tests|shared|docs)$/.test(slug))
    throw Error('Use a story slug like red-moon, with lowercase letters, digits and single hyphens.');
  const dir = path.join(root,slug);
  if (fs.lstatSync(dir,{throwIfNoEntry:false})?.isSymbolicLink()) throw Error('Expected a regular story directory.');
  return dir;
}

function list(root) {
  return fs.readdirSync(root,{withFileTypes:true})
    .filter(d => d.isDirectory() && validId(d.name) &&
      ['story.js','index.html','mission.js'].some(name => fs.existsSync(path.join(root,d.name,name))))
    .map(d => d.name).sort();
}

function keyOf(root, slug) {
  const mission = read(path.join(root,slug,'mission.js'));
  return mission.match(/\b(?:key|saveKey)\s*=\s*['"]([^'"]+)['"]/)?.[1];
}

const samples = {
  'cover.webp':'cover.webp', 'art/approach.webp':'art/approach.webp', 'art/pad.webp':'art/landing.webp',
  'art/store.webp':'art/depot.webp', 'art/nursery.webp':'art/greenhouse.webp',
  'art/camera.webp':'art/dome.webp', 'art/photo.webp':'art/orchard.webp'
};

function create(root, slug, options) {
  const dir = directory(root,slug);
  if (fs.existsSync(dir)) throw Error(`${slug} already exists. Choose a new slug. Nothing was overwritten.`);
  const key = `meridian.${slug}.v1`;
  const other = list(root).find(id => keyOf(root,id) === key);
  if (other) throw Error(`Save key ${key} already belongs to ${other}.`);
  const title = (options.title ?? slug.replaceAll('-',' ').replace(/\b[a-z]/g,c=>c.toUpperCase())).trim();
  const topic = (options.topic ?? 'Multiplication and division').trim();
  if (!title || !topic || /[\r\n]/.test(title + topic)) throw Error('Use a non-empty single line for title and topic.');
  const template = name => fs.readFileSync(path.join(__dirname,'starter',name),'utf8');
  const story = template('story.js').replace("title: 'The Class Photo'", () => 'title: ' + JSON.stringify(title))
    .replace("topic: 'Multiplication and division'", () => 'topic: ' + JSON.stringify(topic));
  // Inherit current shared icons, accessible controls and mobile markup.
  const base = read(path.join(root,'glass-sea','index.html'));
  if (!base.includes('<body class="glass-sea">') || !base.includes('The Glass Sea') || !base.includes('id="scene"'))
    throw Error('The Glass Sea HTML shell changed. Check tools/story/files.cjs before generating a new game.');
  const page = base.replace(/<meta name="description" content="[^"]*">/,
      () => `<meta name="description" content="${html(title)} · ${html(topic)} · A Meridian maths adventure.">`)
    .replace('<body class="glass-sea">',`<body class="${slug}" data-effects="../forgotten-colony/audio">`)
    .replaceAll('The Glass Sea', () => html(title));
  const files = {
    'index.html':page, 'story.js':story, 'game.js':template('game.js'), 'style.css':template('style.css'),
    'mission.js':template('mission.js').replace('meridian.class-photo.v1',key)
  };
  for (const [name, original] of Object.entries(samples)) {
    files[name] = fs.readFileSync(path.join(root,'forgotten-colony',original));
  }
  // Read everything before reserving the name. No overwrite or forced regeneration.
  fs.mkdirSync(dir);
  fs.mkdirSync(path.join(dir,'art'));
  for (const [name,data] of Object.entries(files)) fs.writeFileSync(path.join(dir,name),data,{flag:'wx'});
  return {slug, title, topic, saveKey:key, files:Object.keys(files), url:`http://127.0.0.1:8080/meridian/${slug}/`};
}

module.exports = {create, digest, directory, html, keyOf, list, local, read, samples, validId, write};
