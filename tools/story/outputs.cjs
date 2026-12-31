const fs = require('node:fs');
const path = require('node:path');
const {html, read} = require('./files.cjs');

function integration(root, {slug,title,topic,meta,registered,rooms,key}) {
  if (!meta || registered) return null;
  const number = (read(path.join(root,'index.html')).match(/class="number"/g) || []).length + 1;
  const id = 'story-' + slug;
  const alias = 'story_' + slug.replaceAll('-','_');
  return {
    card:`<a href="./${slug}/" id="${id}">
  <img src="./${slug}/cover.webp" alt="${html(String(meta.coverAlt))}">
  <span class="number">Story ${String(number).padStart(2,'0')}</span>
  <div class="summary">
    <h2>${html(String(title))}</h2>
    <p>${html(String(topic))}</p>
    <div class="action"><span>Start story</span><svg aria-hidden="true"><use href="#go"/></svg></div>
  </div>
</a>`,
    importLine:`import * as ${alias} from './${slug}/mission.js';`,
    progress:`progress('${id}', ${alias}.load(), ${alias}.systems);`,
    testRow:[id,slug,rooms[0].title,key,rooms.length]
  };
}

function brief(report) {
  const {title,slug,meta,rooms,steps,assets,lines,integration,errors,notes} = report;
  const out = ['# ' + title, '', meta?.description || '', '## Route', '', steps.map(s => s.join(' + ')).join(' → ')];
  for (const r of rooms) {
    out.push('', '### ' + r.id + ' · ' + r.title, r.goal,
      '- Requires ' + (r.needs.join(', ') || 'nothing'));
    if (r.question) out.push('- ' + r.question);
    if (r.answer !== undefined) out.push('- Answer for testing — ' + r.answer);
  }
  out.push('', '## Artwork', '', 'Use 800 × 440 framing. Place each target at its centre, measured from the top left. Keep labels and numbers out of the art.');
  for (const file of assets.filter(file => file.endsWith('.webp'))) {
    const room = rooms.find(r => file === `${slug}/art/${r.id}.webp`);
    const positions = room?.markers.map(m => `${m.label} at ${Math.round(m.at[0]/8)}%, ${Math.round(m.at[1]/4.4)}%`);
    const description = positions?.length ? positions.join(', ') :
      file.endsWith('cover.webp') ? meta?.coverAlt : room && [room.device,room.clue].filter(Boolean).join(', ');
    out.push('- ' + file + (description ? ' — ' + description : ''));
  }
  out.push('', '## Recording list', '', `${lines.filter(l => l.clip).length} of ${lines.length} script lines have exact matches in shared/recordings.js.`, '');
  for (const l of lines) out.push(`- ${l.at} · ${l.speaker} · ${l.clip || 'unrecorded'} — ${l.text}`);
  if (integration) {
    out.push('', '## Menu integration', '', 'Insert the card in the Stories navigation in index.html.', '',
      integration.card.replace(/^/gm,'    '), '', 'Add the import to menu.js and the progress call inside refresh().', '',
      '    ' + integration.importLine, '    ' + integration.progress, '',
      `Add a row to the games array in tests/menu.cjs and review the card count and first pickup.`,'',
      '    ' + JSON.stringify(integration.testRow) + ',', '',
      `Include '${slug}' in the story folders in tools/release.cjs. Review menu layout, story counts, manifest and README.`);
  }
  if (notes.length || errors.length) out.push('', '## Checks', '', ...[...notes,...errors].map(msg => '- ' + msg));
  return out.join('\n');
}

function board(root, report) {
  const {slug,title,rooms} = report;
  const art = path.join(root,slug,'art');
  const used = new Set(rooms.flatMap(r => [r.id,r.after]));
  const extras = fs.existsSync(art) ? fs.readdirSync(art)
    .filter(name => /^[a-z0-9-]+\.webp$/.test(name))
    .map(name => name.slice(0,-5)).filter(id => !used.has(id))
    .map(id => ({id,title:'Other frame · ' + id,goal:'',markers:[]})) : [];
  const data = JSON.stringify({slug,title,rooms:[...rooms,...extras]}).replaceAll('<','\\u003c');
  const page = read(path.join(__dirname,'board.html')).replace('/* STORY_DATA */', () => data);
  const dir = path.join(root,'tests','bin');
  fs.mkdirSync(dir,{recursive:true});
  const file = path.join(dir,slug + '-board.html');
  fs.writeFileSync(file,page);
  return file;
}

module.exports = {brief,board,integration};
