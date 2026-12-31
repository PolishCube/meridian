const fs = require('node:fs');
const path = require('node:path');
const {read, validId, samples} = require('./files.cjs');

const style = 'Cinematic live-action science fiction on location. Tangible worn equipment, natural light, ' +
  'clear silhouettes and legible midtones. No lettering, numbers, logos, diagrams, controls over the picture or watermarks.';
const positions = ['Top left','Top right','Bottom left','Bottom right'];

function artwork(root, report, story, tag) {
  const {slug,title,meta,rooms} = report;
  const media = story.media || {};
  const direction = [style,media.style].filter(Boolean).join(' ');
  const frames = new Map();
  const menu = read(path.join(root,'index.html'));
  const alt = menu.match(new RegExp(`src="\\./${slug}/cover.webp" alt="([^"]+)"`))?.[1];
  function frame(id, description, extra = {}) {
    if (!validId(id)) throw Error('Invalid frame name ' + id);
    const file = id === 'cover' ? 'cover.webp' : 'art/' + id + '.webp';
    const target = slug + '/' + file;
    const dest = path.join(root,target);
    let status = fs.existsSync(dest) ? 'Installed' : 'Missing';
    if (meta && samples[file] && status === 'Installed' &&
        fs.readFileSync(dest).equals(fs.readFileSync(path.join(root,'forgotten-colony',samples[file])))) status = 'Sample';
    frames.set(id,{id,target,status,description:media.art?.[id] || description,...extra});
  }
  frame('cover',meta?.coverAlt || alt || title);
  for (const r of rooms) {
    if (r.id === 'cover' || frames.has(r.id)) throw Error('Overlapping media IDs for ' + r.id);
    const targets = r.markers.map(({label,at:[x,y,w,h]}) =>
      `${label} centred at ${Math.round(x/8)}% across, ${Math.round(y/4.4)}% down (about ${Math.round(w/8)}% wide by ${Math.round(h/4.4)}% high)`);
    const details = targets.length ? 'Interactive objects measured from the top left. ' + targets.join('. ') + '.' :
      [r.device,r.clue].filter(Boolean).join(' and ');
    frame(r.id,`${r.title}. Player goal — ${r.goal}.`,{title:r.title,details,markers:r.markers});
  }
  for (const [, , text,id] of story.shots ?? (Array.isArray(story.opening) ? story.opening : [])) {
    if (!frames.has(id)) frame(id,'Opening still. Depict the situation described here. ' + text);
  }
  for (const r of rooms) if (r.after) {
    if (frames.has(r.after)) throw Error('Two frames use ' + r.after + '. Give the solved view a separate ID.');
    const result = story.rooms.find(item => item.id === r.id).result;
    frame(r.after,`${r.title} after success. ${result}`,{title:r.title + ' · After',reference:frames.get(r.id).target,markers:r.markers});
  }
  const finale = story.ending?.art || (slug === 'night-bloom' ? 'bloom' : null);
  if (finale && !frames.has(finale)) frame(finale,'Closing still. ' + (story.ending.line || story.ending));
  for (const [id,description] of Object.entries(media.art || {})) if (!frames.has(id)) frame(id,description);

  const all = [...frames.values()];
  const titleLine = `Meridian game art for “${title}”. ${direction}`;
  const edits = 'Use each supplied image as the corresponding before view. Preserve its camera, scale, lighting and object positions. Change only the result of the action.';
  const describe = f => [f.description,f.details].filter(Boolean).join(' ');
  for (const f of all) {
    f.prompt = [titleLine, f.id === 'cover'
      ? 'A single full-bleed vertical 1:2 cover. Keep the main subject in the upper two thirds and the lower quarter dark for the menu.'
      : 'One full-bleed landscape 20:11 adventure still. Keep targets separate with space for the player to tap.',
      f.reference ? edits : '', describe(f)].filter(Boolean).join('\n');
    f.input = f.id + '-' + tag([f.target,f.prompt,f.reference]);
  }
  // Group solved views separately so their source images can be supplied in order.
  const sheets = [];
  for (const solved of [false,true]) {
    const queue = all.filter(f => f.id !== 'cover' && !!f.reference === solved);
    while (queue.length >= 4) {
      const cells = queue.splice(0,4);
      const input = 'sheet-' + tag(cells.map(f => f.input));
      cells.forEach((f,i) => { f.sheet = input; f.cell = i; });
      sheets.push({input,frames:cells.map(f=>f.id),references:cells.map(f=>f.reference).filter(Boolean),
        prompt:[titleLine,'One 16:9 landscape atlas of exactly four wide stills. A 2 by 2 grid with hard cuts precisely halfway across and halfway down. Edge to edge. No gutters, frames or labels. Keep each description within its own quadrant.',
          solved ? edits : '',...cells.map((f,i) => positions[i] + ' — ' + describe(f))].filter(Boolean).join('\n\n')});
    }
  }
  return {frames:all,sheets};
}

function sharp() {
  let location;
  try { location = require.resolve('sharp',{paths:[__dirname,path.dirname(process.execPath)]}); }
  catch { throw Error('Image processing needs Sharp. Install it with npm install --no-save --package-lock=false sharp.'); }
  return require(location);
}

// Keep seam pixels out of all four frames, including odd-sized source sheets.
// 1672 × 941 produces 836 × 470 cells and an 820 × 451 crop at (8,10).
async function prepareImage(bytes, frame, atlas) {
  const image = sharp()(bytes,{limitInputPixels:48_000_000});
  const {width,height,pages,format,orientation} = await image.metadata();
  if (!['png','jpeg','webp'].includes(format) || pages > 1 || orientation > 1)
    throw Error('Use a single upright PNG, JPG or WebP.');
  const cover = frame.id === 'cover';
  const [w,h] = cover ? [640,1280] : [820,451];
  const cw = atlas ? Math.floor(width/2) : width, ch = atlas ? Math.floor(height/2) : height;
  if (cw < w * .75 || ch < h * .75 || (cover ? cw >= ch : cw/ch < 1.4 || cw/ch > 2.25))
    throw Error(`Unexpected ${cw} × ${ch} ${cover ? 'cover' : 'scene'}. Check sheet layout and orientation.`);
  const inset = atlas ? Math.max(2, Math.round(cw/105)) : 0;
  const scale = Math.min((cw-2*inset)/w,(ch-2*inset)/h);
  const crop = {width:Math.round(w*scale),height:Math.round(h*scale)};
  crop.left = (atlas ? frame.cell%2 * cw : 0) + Math.round((cw-crop.width)/2);
  crop.top = (atlas ? Math.floor(frame.cell/2) * ch : 0) + Math.round((ch-crop.height)/2);
  const bytesOut = await image.extract(crop).resize(w,h,{fit:'fill'}).toColourspace('srgb').webp({quality:92}).toBuffer();
  return {bytes:bytesOut,info:{width:w,height:h,crop,source:[width,height]}};
}

module.exports = {artwork,prepareImage,sharp};
