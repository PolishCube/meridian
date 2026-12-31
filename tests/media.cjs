// Run with Node 24 and Sharp. Add --browser to verify the static review page in Chrome.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {tmpdir} = require('node:os');
const {pathToFileURL} = require('node:url');
const {spawnSync} = require('node:child_process');
const {inspect} = require('../tools/story/inspect.cjs');
const {refs} = require('../tools/story/media.cjs');
const {narration,spoken} = require('../tools/story/narration.cjs');
const {decodeWave,batchCuts,clipWave} = require('../tools/story/voice-audio.cjs');
const {openBrowser} = require('../tools/story/play.cjs');
const sharp = require(require.resolve('sharp',{paths:[__dirname,path.dirname(process.execPath)]}));
const project = path.resolve(__dirname,'..');

// Synthetic test signals with silent gaps. No project recordings are modified.
function signal(seconds,rows) {
  const rate=24000, length=Math.round(rate*seconds);
  const data=Buffer.alloc(44+length*4);
  data.write('RIFF'); data.writeUInt32LE(data.length-8,4);
  data.write('WAVEfmt ',8); data.writeUInt32LE(16,16); data.writeUInt16LE(1,20);
  data.writeUInt16LE(2,22); data.writeUInt32LE(rate,24); data.writeUInt32LE(rate*4,28);
  data.writeUInt16LE(4,32); data.writeUInt16LE(16,34);
  data.write('data',36); data.writeUInt32LE(length*4,40);
  for (const {start,end} of rows) {
    for (let i=Math.round(start*rate);i<Math.round(end*rate);i++) {
      const value=Math.round(5500*Math.sin(i/11));
      data.writeInt16LE(value,44+4*i);
      data.writeInt16LE(value,46+4*i);
    }
  }
  return data;
}

// Exercise real image decoding, manifest and CLI paths without depending on Commons availability.
async function testReferences(root,work,cli) {
  const {slug,folder} = work;
  const local = cli(['--query','Pip','--local']);
  assert.equal(local.references[0].file,'shared/art/pip.webp');
  assert.equal(local.references[0].frame,null);
  const pad = cli(['--query','perimeter','--frame','pad','--local']);
  assert.equal(pad.references[0].file,'forgotten-colony/art/landing-done.webp');
  assert.equal(cli(['--local','--query','unfindable']).references.length,0);
  assert.match(cli(['--query','cat','--frame','bad-frame'],1).errors[0],/Unknown frame/);
  assert.match(cli(['--query','cat','--limit','9'],1).errors[0],/limit/);
  assert.match(cli(['--query','  '],1).errors[0],/subject/);
  const report=inspect(root,slug);
  const options={query:'radio mast & tower',frame:'store',limit:'2'};
  const bytes=await sharp({create:{width:700,height:450,channels:3,background:'darkred'}}).png().toBuffer();
  const info={
    url:'https://upload.wikimedia.org/wikipedia/commons/a/ab/Tower.png',
    thumburl:'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Tower.png/960px-Tower.png',
    descriptionurl:'https://commons.wikimedia.org/wiki/File:Tower.png',
    mime:'image/png',sha1:'one',
    extmetadata:{Artist:{value:'<a>Pat &amp; Sam</a>'},LicenseShortName:{value:'CC BY 4.0'},
      LicenseUrl:{value:'https://creativecommons.org/licenses/by/4.0/'}}
  };
  function page(index,fields) {
    return {index,title:'File:Tower.png',imageinfo:[{...info,...fields}]};
  }
  const pages=[page(4,{}),page(2,{mime:'image/svg+xml'}),page(1,{thumburl:'https://example.org/redirect'}),
    page(3,{sha1:'bad',thumburl:info.thumburl+'?corrupt'}),page(5,{})];
  const realFetch=global.fetch, urls=[];
  try {
    global.fetch=async (url,opts)=>{
      assert.equal(opts.redirect,'error');
      urls.push(String(url));
      if (url instanceof URL) {
        assert.equal(url.origin,'https://commons.wikimedia.org');
        assert.equal(url.searchParams.get('gsrsearch'),options.query+' filetype:bitmap');
        return Response.json({query:{pages}});
      }
      return new Response(url===info.thumburl ? bytes : 'corrupt',{headers:{'Content-Type':'image/png'}});
    };
    const found=await refs(root,report,options);
    assert.equal(found.references.length,1);
    assert.equal(found.notes.length,1);
    assert.deepEqual(urls.slice(1),[info.thumburl+'?corrupt',info.thumburl]);
    const [item]=found.references;
    assert.equal(item.source,info.descriptionurl);
    assert.equal(item.artist,'Pat & Sam');
    assert.equal(item.license,'CC BY 4.0');
    assert.equal(item.licenseUrl,info.extmetadata.LicenseUrl.value);
    assert.equal(path.dirname(item.path),path.join(folder,'references'));
    assert.equal((await sharp(fs.readFileSync(item.path)).metadata()).format,'webp');
    const cached=await refs(root,report,options);
    assert(cached.cached);
    assert.equal(urls.length,3);
    fs.unlinkSync(item.path);
    assert.equal(cli(['--frame','store']).references.length,1);
    assert.equal((await refs(root,report,options)).cached,false);
    assert(fs.existsSync(item.path));
    global.fetch=async ()=>Response.json({error:{code:'failed',info:'Search unavailable'}});
    await assert.rejects(refs(root,report,{...options,refresh:true}),/Search unavailable/);
    assert.deepEqual((await refs(root,report,options)).references,[item]);
    global.fetch=async ()=>Response.json({batchcomplete:true});
    assert.equal((await refs(root,report,{query:'empty'})).references.length,0);
  } finally { global.fetch=realFetch; }
  const saved=cli([]);
  assert.equal(saved.references.length,3);
  assert.equal(cli(['--frame','store']).references.length,2);
  const plan=JSON.parse(fs.readFileSync(path.join(folder,'plan.json'),'utf8'));
  assert.deepEqual(plan.references,saved.references);
  assert.deepEqual(plan.frames,work.frames);
  assert.deepEqual(plan.sheets,work.sheets);
  assert.deepEqual(fs.readdirSync(path.join(folder,'input')),[]);
}

async function browserTest(work) {
  const browser=await openBrowser(true);
  try {
    const page=await browser.newPage({viewport:{width:1280,height:900}});
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(pathToFileURL(path.join(work.folder,'index.html')).href);
    assert.equal(await page.locator('article').count(),work.frames.length);
    await page.locator('#toggle input').check();
    assert(await page.locator('.picture span').first().isVisible());
    for (const width of [1280,375]) {
      await page.setViewportSize({width,height:820});
      for (const tab of ['Artwork','Sheets','References','Voice lines','Batches']) {
        await page.getByRole('button',{name:tab,exact:true}).click();
        assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1),tab + ' overflow');
        await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
      }
    }
    await page.getByRole('button',{name:'Artwork',exact:true}).click();
    await page.locator('article').filter({hasText:'Battery Store'}).getByRole('button',{name:'References (2)'}).click();
    assert.equal(await page.locator('#forFrame').inputValue(),'store');
    assert.equal(await page.locator('.reference').count(),2);
    assert.equal(await page.locator('.reference a[href^="https://commons.wikimedia.org/"]').count(),1);
    await page.getByRole('searchbox').fill('Pat & Sam');
    assert.equal(await page.locator('.reference').count(),1);
    assert.equal(await page.getByRole('button',{name:'Copy path'}).count(),1);
    await page.reload();
    assert.equal(await page.locator('.reference').count(),work.references.length);
    await page.getByRole('button',{name:'Voice lines'}).click();
    await page.locator('#staged').check();
    const clips=page.locator('audio');
    assert.equal(await clips.count(),work.lines.filter(l=>l.preview).length);
    await clips.first().evaluate(a=>new Promise((ok,fail)=>{
      a.onloadedmetadata=()=>ok(a.duration);
      a.onerror=()=>fail(Error('Audio could not load'));
      a.load();
    }));
    await page.locator('#play').click();
    await page.locator('.playing').first().waitFor();
    assert.equal(await page.locator('#play').textContent(),'Stop');
    await page.locator('#play').click();
    await page.locator('#speaker').selectOption('Pip');
    assert.equal(await page.locator('#reference audio').count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    await page.locator('#speaker').selectOption('');
    await page.locator('#attention').selectOption('flagged');
    assert.equal(await page.locator('.line').count(),work.coverage.reviewFirst.length);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

async function test(root) {
  const slug='photo-test';
  const file = name => path.join(root,name);
  for (const name of ['package.json','tools/story.cjs','tools/story','tools/release.cjs','index.html','menu.js',
    'shared','updates.js','forgotten-colony/art','forgotten-colony/cover.webp','forgotten-colony/audio','glass-sea/index.html',
    'forgotten-colony/mission.js','docs/forgotten-colony.md']) {
    fs.cpSync(path.join(project,name),file(name),{recursive:true});
  }
  function run(args,code=0) {
    const result=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',windowsHide:true,maxBuffer:5e6,
      env:{...process.env,NODE_PATH:[path.join(project,'node_modules'),process.env.NODE_PATH].filter(Boolean).join(path.delimiter)}});
    assert.equal(result.status,code,result.stderr || result.stdout.slice(-1200));
    return result.stdout;
  }
  const media = (flags=[],code=0)=>JSON.parse(run(['tools/story.cjs','media',slug,'--json',...flags],code));
  run(['tools/story.cjs','new',slug,'--title','The Class Photo']);
  const story=file(slug+'/story.js'), index=file('shared/recordings.js');
  const original=fs.readFileSync(index,'utf8');
  const script=fs.readFileSync(story,'utf8').replace("id: 'store',","id: 'store', after: 'store-done',") +
    '\nexport const media = ' + JSON.stringify({style:'Low winter sun.',art:{store:'State of the charger.'},
      lines:[{speaker:'Nia',at:'extra',text:'Is 7 × 3 = 21?'}]}) + ';\n';
  fs.writeFileSync(story,script);
  const noCast=media(['--check-voices'],1);
  assert(noCast.coverage.missingInputs>0 && noCast.issues.length===1);
  assert(noCast.batches.every(b=>b.status==='Choose voice' && !b.sound.voice_id));
  assert.equal(media(['--next-voice']).sound,null);
  const castFile=file('tests/bin/media/meridian-cast.json');
  const cast={voices:Object.fromEntries(Object.keys(noCast.cast).map(role=>[role,'voice_fixture_'+role])),
    reference:{Nia:'../invalid.wav'},privateNote:'ignored in the plan'};
  fs.writeFileSync(castFile,JSON.stringify(cast));
  const work=media(), folder=work.folder;
  assert.equal(work.cast.Nia.reference,null);
  assert.equal(work.cast.Pip.reference,'shared/voices/light-pip.wav');
  assert(!JSON.stringify(work).includes(cast.privateNote));
  assert.notEqual(work.batches[0].input,noCast.batches[0].input);
  assert.equal(work.batches[0].sound.voice_id,cast.voices[work.batches[0].speaker]);
  assert.deepEqual(media(['--next-voice']).sound,work.batches[0].sound);
  for (const label of ['Check the case','Take lamp fuse','Fit lamp fuse','Check lamps','Go to Battery Store',
    'Replay the ending','Try again. Ask Pip for a hint.']) assert(work.lines.some(l=>l.text===label),label);
  await testReferences(root,work,(flags,code=0)=>JSON.parse(run(['tools/story.cjs','refs',slug,'--json',...flags],code)));
  const input=name=>path.join(folder,'input',name);
  const staged=name=>path.join(folder,'preview',name);
  const cover=work.frames.find(f=>f.id==='cover');
  assert.equal(cover.status,'Sample');
  assert.equal(work.frames.filter(f=>f.id==='pad').length,1);
  assert(work.frames.find(f=>f.id==='store-done').reference.endsWith('/store.webp'));
  assert(work.sheets[0].prompt.includes('State of the charger.'));
  assert(work.sheets[0].prompt.includes('50% across'));
  assert(work.lines.find(l=>l.at.includes('extra')).spoken.includes('times'));
  assert.equal(spoken('2x + 5 cm² ≥ 1 m²'),'two times X plus five square centimetres is greater than or equal to one square metre');
  const conflict=narration(root,{slug,lines:['Pip','Nia','Pip'].map(speaker=>({speaker,at:'a',text:'Over here!'}))},{},()=>1);
  assert.equal(conflict.lines.length,1);
  assert.equal(conflict.lines[0].status,'Voice conflict');
  assert.equal(conflict.batches.length,0);
  const batch=work.batches.find(b=>b.ids.length>1);
  assert(batch && batch.sound.seconds<=60);
  const line=work.lines.find(l=>l.id===batch.ids[0]);
  const silent=signal(2,[]);
  assert.throws(()=>clipWave(decodeWave(silent),line,false),/Silent/);
  assert.throws(()=>decodeWave(silent.subarray(0,120)),/Truncated/);
  const broken=signal(batch.sound.seconds,[{start:0,end:batch.sound.seconds}]);
  const unbroken=decodeWave(broken);
  assert.throws(()=>clipWave(unbroken,line,batchCuts(unbroken,batch.sound.transcript)[0]),/cut/);
  assert.throws(()=>clipWave(unbroken,line,true),/cut/);
  assert.equal(batch.input,work.batches[0].input);
  fs.writeFileSync(input(line.id+'.wav'),silent);
  const partial=media(['--next-voice']);
  assert.equal(partial.input,input(batch.ids[1]+'.wav'));
  assert.equal(partial.sound.transcript.length,1);
  assert.equal(partial.sound.transcript[0].text,batch.sound.transcript[1].text);
  fs.writeFileSync(input(batch.input+'.wav'),signal(batch.sound.seconds,batch.sound.transcript));
  const rejected=media(['--voices-only','--stage'],1);
  assert.equal(rejected.batches[0].status,'Source saved');
  assert.notEqual(media(['--next-voice']).input,input(batch.input+'.wav'));
  assert(rejected.coverage.reviewFirst.includes(line.id));
  assert.equal(rejected.staged,batch.ids.length-1);
  assert.match(media(['--voices-only','--apply'],1).errors[0],/Silent/);
  fs.unlinkSync(input(line.id+'.wav'));
  const image=(width,height,background)=>sharp({create:{width,height,channels:3,background}}).png();
  const colours=['red','lime','blue','yellow'];
  const panels=await Promise.all(colours.map(async (color,i)=>({input:await image(836,470,color).toBuffer(),left:836*(i%2),top:470*Math.floor(i/2)})));
  await image(1672,941,'black').composite(panels).toFile(input(work.sheets[0].input+'.png'));
  await image(800,1600,'grey').toFile(input(cover.input+'.png'));
  const before=fs.readFileSync(file(cover.target));
  const only=media(['--stage','--voices-only']);
  assert.equal(only.staged,batch.ids.length);
  assert(only.frames.every(f=>!f.preview));
  assert.match(media(['--apply'],1).errors[0],/stage/);
  const preview=media(['--stage']);
  assert.equal(preview.references.length,3);
  assert.equal(preview.staged,5+batch.ids.length);
  assert.equal(fs.readFileSync(index,'utf8'),original);
  assert(fs.readFileSync(file(cover.target)).equals(before));
  // Keep Sharp's file cache from holding open a preview we deliberately change below.
  const info=await sharp(fs.readFileSync(staged(cover.target))).metadata();
  assert.deepEqual([info.width,info.height,info.format],[640,1280,'webp']);
  for (const [i,id] of work.sheets[0].frames.entries()) {
    const f=preview.frames.find(f=>f.id===id);
    assert.deepEqual(f.preview.crop,{width:820,height:451,left:8+836*(i%2),top:10+470*Math.floor(i/2)});
    const pixel=await sharp(fs.readFileSync(staged(f.target))).resize(1,1).raw().toBuffer();
    assert.deepEqual([...pixel].map(v=>v>127),[[true,false,false],[false,true,false],[false,false,true],[true,true,false]][i]);
  }
  const wave=decodeWave(fs.readFileSync(staged(line.target)));
  assert.equal(wave.rate,24000);
  assert(wave.mono.some(n=>n>.12) && wave.mono.every(n=>Math.abs(n)<.15));
  if (process.argv.includes('--browser')) await browserTest(preview);
  fs.writeFileSync(story,script.replace(line.text,'This is a different take.'));
  assert.match(media(['--apply'],1).errors[0],/stage/);
  fs.writeFileSync(story,script);
  fs.writeFileSync(staged(cover.target),'damaged');
  assert.match(media(['--apply'],1).errors[0],/preview/);
  assert.equal(fs.readFileSync(index,'utf8'),original);
  media(['--stage']);
  const installed=media(['--apply']);
  assert.deepEqual(installed.references,preview.references);
  assert.equal(installed.installed.length,preview.staged);
  assert(fs.readFileSync(file(installed.backup+'/'+cover.target)).equals(before));
  // The conflict test loaded the old map before the CLI subprocess appended clips.
  const registry=(await import(pathToFileURL(index).href+'?installed')).recordings;
  const historic=require(path.join(project,'shared','recordings.js')).recordings;
  for (const [text,clip] of historic) assert.equal(registry.get(text),clip);
  assert.equal(registry.get(line.text),path.basename(line.target));
  assert.equal(media().lines.find(l=>l.id===line.id).status,'Recorded');
  const remaining=media(['--stage']);
  assert.equal(remaining.staged,0);
  assert.deepEqual(remaining.batches.map(b=>b.input),work.batches.slice(1).map(b=>b.input));
  await image(800,1600,'purple').toFile(input(cover.input+'.png'));
  media(['--stage']);
  assert.match(media(['--apply'],1).errors[0],/replace-art/);
  assert.equal(media(['--apply','--replace-art']).installed.length,1);
  let mp3;
  if (process.argv.includes('--mp3')) {
    const next=remaining.lines.find(l=>l.status==='To record');
    fs.writeFileSync(input(next.id+'.wav'),signal(2,[{start:.2,end:1.7}]));
    const flags=['--voices-only','--mp3'];
    const preview=media([...flags,'--stage']);
    const item=preview.lines.find(l=>l.id===next.id);
    assert.equal(preview.staged,1);
    assert.equal(item.preview.rate,24000);
    assert.equal(item.preview.bitrate,80000);
    assert.equal(media().staged,1);
    assert.match(item.target,/\.mp3$/);
    assert.match(media(['--voices-only','--apply'],1).errors[0],/stage/);
    const decoded=spawnSync(process.env.MERIDIAN_FFMPEG || 'ffmpeg',[
      '-nostdin','-v','error','-i',staged(item.target),'-f','s16le','pipe:1'
    ],{windowsHide:true});
    assert.equal(decoded.status,0);
    assert(Math.abs(decoded.stdout.length/48000-item.preview.seconds)<.1);
    mp3=media([...flags,'--apply']).installed[0];
    assert.equal(mp3,item.target);
    assert(fs.readFileSync(file(mp3)).equals(fs.readFileSync(staged(item.target))));
    assert(!fs.readFileSync(index,'utf8').includes('voice_fixture_'));
    console.log('Passed 24 kHz mono MP3 stage, decode, format mismatch and install checks.');
  }
  run(['tools/release.cjs']);
  run(['tools/release.cjs','--check']);
  assert(fs.readFileSync(file('assets.js'),'utf8').includes(line.target));
  if (mp3) assert(fs.readFileSync(file('assets.js'),'utf8').includes(mp3));
  assert(!fs.readFileSync(file('assets.js'),'utf8').includes('/references/'));
  console.log('Passed reference searches and caching, odd-sized sheet crops, WebP cover, timed stereo takes, rejection cases, exact recording lookup, backups and offline manifest.' +
    (process.argv.includes('--browser') ? ' Review tabs, phone layout and playback metadata passed in Chrome.' : ''));
}

const temp=fs.mkdtempDisposableSync(path.join(tmpdir(),'meridian-media-'));
test(temp.path).catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>temp.remove());
