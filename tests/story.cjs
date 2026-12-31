// Node 24. Add --play for WebKit, or --chrome for installed Chrome.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {tmpdir} = require('node:os');
const {pathToFileURL} = require('node:url');
const {spawnSync} = require('node:child_process');
const {inspect} = require('../tools/story/inspect.cjs');
const {play,openBrowser} = require('../tools/story/play.cjs');

const project = path.resolve(__dirname,'..');
const slug = 'test-orbit';
const chrome = process.argv.includes('--chrome');
const shots = process.argv.includes('--screenshots') ? path.join(project,'tests','bin','authoring') : undefined;

function fixture(root) {
  const copy = name => fs.cpSync(path.join(project,name),path.join(root,name),{recursive:true});
  for (const name of ['package.json','tools/story.cjs','tools/story','tools/serve.cjs','tools/release.cjs','updates.js',
    'glass-sea/index.html','shared','forgotten-colony/cover.webp','forgotten-colony/audio','forgotten-colony/art',
    'index.html','menu.js','icon-180.png','manifest.webmanifest']) copy(name);
  fs.mkdirSync(path.join(root,'last-light'));
  copy('last-light/mission.js');
}

async function test(root) {
  function cli(args, status = 0) {
    const result = spawnSync(process.execPath,['tools/story.cjs',...args,'--json'],{cwd:root,encoding:'utf8',windowsHide:true});
    assert.equal(result.status,status,result.stderr || result.stdout);
    return JSON.parse(result.stdout);
  }
  const file = name => path.join(root,slug,name);
  const read = name => fs.readFileSync(file(name),'utf8');
  const menu = fs.readFileSync(path.join(root,'index.html'),'utf8');
  for (const unsafe of ['../escape','C:\\escape','bad slug','con','shared','the-last-light']) cli(['new',unsafe],1);
  const made = cli(['new',slug,'--title','Aster & Pip’s $& Photo','--topic','Groups']);
  assert.equal(made.saveKey,'meridian.test-orbit.v1');
  assert(read('index.html').includes('Aster &amp; Pip’s $&amp; Photo'));
  assert(!read('index.html').includes('The Glass Sea'));
  const script = read('story.js');
  cli(['new',slug],1);
  assert.equal(read('story.js'),script);
  assert.equal(fs.readFileSync(path.join(root,'index.html'),'utf8'),menu);
  assert(cli(['list']).some(s => s.slug === slug && s.key === made.saveKey));
  const report = cli(['check',slug]);
  assert.deepEqual(report.steps,[['pad'],['store','nursery'],['camera']]);
  assert(report.assets.includes(slug + '/art/photo.webp'));
  assert(report.assets.includes('shared/film.js'));
  assert(report.lines.some(line => line.at === 'pad · question'));
  assert.deepEqual(report.errors,[]);
  assert(cli(['check','--all'],1).some(r => r.slug === slug && !r.errors.length));
  const brief = spawnSync(process.execPath,['tools/story.cjs','brief',slug],{cwd:root,encoding:'utf8',windowsHide:true});
  assert(brief.stdout.includes('Aster &amp; Pip’s $&amp; Photo'));
  assert(brief.stdout.includes("progress('story-test-orbit'"));
  assert(brief.stdout.includes('Lamps at 50%, 57%'));
  const game = read('game.js');
  fs.writeFileSync(file('game.js'),game + "\nimport './missing.js';\n");
  assert(cli(['check',slug],1).errors.some(e => e.includes('missing.js')));
  fs.writeFileSync(file('game.js'),game);
  const release = cli(['check',slug,'--release'],1);
  assert(release.errors.some(e => e.includes('Example content')));
  assert(release.errors.some(e => e.includes('offline route')));
  const {file:board} = cli(['board',slug]);
  assert(fs.readFileSync(board,'utf8').includes('Signal Pad'));
  const {correct} = require(file('mission.js'));
  for (const input of ['3.5','03.50','+3,50',' 3.5 ']) assert(correct({answer:3.5},input));
  for (const input of ['',' ','35e-1','3.50000000000000001','0x3','3.5m']) assert(!correct({answer:3.5},input));
  assert(correct({answer:-0.5},'−.50'));
  for (const [before,after,expected] of [
    ["id: 'nursery'","id: 'store'",'duplicate room'],
    ["needs: ['nursery','store']","needs: ['ghost']",'unknown prerequisite'],
    ["needs: ['pad']","needs: ['camera']",'Unreachable'],
    ['[396,250,350,128]','[799,200,300,100]','rectangle'],
    ["answer: '6'","answer: '12'",'match one'],
    ["art: 'photo'","art: 'lost'",'lost.webp'],
    ["speaker: 'Nia'","speaker: 'Noone'",'noone.webp']
  ]) {
    fs.writeFileSync(file('story.js'),script.replace(before,after));
    assert(cli(['check',slug],1).errors.some(e => e.includes(expected)),expected);
  }
  fs.writeFileSync(file('story.js'),script);
  // Try the generated snippets against the real menu and cache builder in the disposable copy.
  const entry = cli(['brief',slug]).integration;
  assert.deepEqual(entry.testRow,['story-test-orbit',slug,'Signal Pad',made.saveKey,4]);
  const rewrite = (file, before, replacement) => {
    const dest = path.join(root,file);
    const source = fs.readFileSync(dest,'utf8');
    assert(source.includes(before), 'Check integration instructions for ' + file);
    fs.writeFileSync(dest,source.replace(before,() => replacement));
  };
  rewrite('index.html','</nav>',entry.card + '</nav>');
  rewrite('menu.js','function refresh() {',entry.importLine + '\nfunction refresh() {\n  ' + entry.progress);
  rewrite('tools/release.cjs',"'shared','last-light'",`'shared','${slug}','last-light'`);
  rewrite(slug + '/story.js','sample: true','sample: false');
  for (const name of made.files.filter(file => file.endsWith('.webp')))
    fs.copyFileSync(path.join(root,'forgotten-colony/art/solar.webp'),file(name));
  for (const args of [['--check','menu.js'],['tools/release.cjs'],['tools/release.cjs','--check']]) {
    const run = spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',windowsHide:true});
    assert.equal(run.status,0,run.stderr);
  }
  assert.deepEqual(cli(['check',slug,'--release']).errors,[]);
  for (const id of ['last-light','forgotten-colony','glass-sea']) {
    const result = inspect(project,id);
    assert.deepEqual(result.errors,[],id);
    assert(result.lines.some(line => line.clip),id + ' recording detection');
  }
  console.log('Passed generation, overwrite and save isolation, branching, assets, answers, legacy formats, failure cases and menu/offline integration.');
  if (chrome || process.argv.includes('--play')) {
    cli(['new','class-photo','--title','The Class Photo']);
    const preview = cli(['check','class-photo']);
    await play(root,preview,chrome,shots);
    await checkBoard(cli(['board','class-photo']).file);
    console.log('Passed phone and desktop playthroughs, reload, reset and scene measurements in ' + (chrome ? 'Chrome' : 'WebKit') + '.');
  }
}

async function checkBoard(board) {
  const browser = await openBrowser(chrome);
  try {
    const page = await browser.newPage({viewport:{width:1200,height:800}});
    await page.goto(pathToFileURL(board).href);
    await page.locator('#scene').evaluate(img => img.decode());
    await page.locator('#spots button').first().click();
    assert.equal(await page.locator('#coords').inputValue(),'[396,250,350,128]');
    const box = await page.locator('#stage').boundingBox();
    await page.mouse.move(box.x+box.width*.25, box.y+box.height*.25);
    await page.mouse.down();
    await page.mouse.move(box.x+box.width*.75, box.y+box.height*.75);
    await page.mouse.up();
    const rect = JSON.parse(await page.locator('#coords').inputValue());
    assert(rect.every((v,i) => Math.abs(v - [400,220,400,220][i]) <= 2));
    if (shots) await page.screenshot({path:path.join(shots,'board.png')});
    await page.locator('#rooms').selectOption('1');
    assert.equal(await page.locator('#coords').inputValue(),'');
  } finally { await browser.close(); }
}

const temp = fs.mkdtempDisposableSync(path.join(tmpdir(),'meridian-author-'));
(async () => {
  try { fixture(temp.path); await test(temp.path); }
  finally { temp.remove(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
