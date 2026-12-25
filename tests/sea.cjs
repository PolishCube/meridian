// node tests/sea.cjs [--chrome] [--ipad] [--playback] [https://.../]
const {webkit,chromium,devices}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const root = path.resolve(__dirname, '../glass-sea');
const {rooms}=require(path.join(root,'story.js'));
const {answer,matches,draft}=require(path.join(root,'bench.js'));
const {route}=require(path.join(root,'mission.js'));
const out=path.join(__dirname,'bin','sea');
const args=process.argv.slice(2);
const chrome=args.includes('--chrome'),ipad=args.includes('--ipad');
const playback=args.includes('--playback');
const url=args.find(a=>a.startsWith('https://'));
const base = '/meridian/glass-sea/';
const server = require('../tools/serve.cjs')();
const solutions=[[3,4],[6,3],[3,5],[4,3],[5,3],[4,5],[6,4],[7,2]];
const puzzles=rooms.filter(r=>r.rows);
for(const [i,r] of puzzles.entries()) {
  const solutionsFound=[];
  for(let x=0;x<=10;x++) for(let y=0;y<=10;y++) if(matches(r,{x,y}).every(Boolean)) solutionsFound.push([x,y]);
  assert.deepEqual(solutionsFound,[solutions[i]]);
  assert.deepEqual(answer(r),solutions[i]);
  assert.equal(matches(r,draft(r)).every(Boolean),false);
}
const start={here:'pier',done:[],found:[],used:[],seen:[]};
assert(!route(start).open(rooms.at(-1)));
assert(route({...start,done:['pier','bell','post']}).open(rooms[4]));
assert(!route({...start,done:['pier','bell','post','kelp']}).open(rooms[5]));
async function play(url) {
  fs.mkdirSync(out,{recursive:true});
  const browser=await (chrome?chromium.launch({channel:'chrome'}):webkit.launch());
  const context=await browser.newContext({...devices[ipad?'iPad (gen 7)':'iPhone 13'],deviceScaleFactor:1,reducedMotion:playback?'no-preference':'reduce',hasTouch:true});
  const page=await context.newPage();
  page.setDefaultTimeout(6500);
  const failures=[];
  page.on('pageerror',e=>{console.error(e.message);failures.push(e.message);});
  page.on('response',r=>{if(r.status()>=400)failures.push([r.url(),r.status()]);});
  const one=s=>page.locator(s).first();
  const click=s=>one(s).tap();
  const tap=(a)=>page.locator(`[data-do="${a}"]:visible`).last().tap();
  const op=a=>click(`[data-op="${a}"]`);
  const dial=a=>click(`[data-dial="${a}"]`);
  const spot=a=>click(`.mark[data-id="${a}"]`);
  const backdrop=async name=>{
    await page.locator(`#scene .background[src="./art/${name}.webp"]`).waitFor();
    if(['pier','gate','reef'].includes(name.split('-')[0])){
      assert.equal(await page.locator('.wildlife img').count(),0,'Wildlife already painted into '+name);
    }
  };
  const shot=async name=>{
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    const over=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('#adventure').scrollWidth-document.querySelector('#adventure').clientWidth]);
    assert(over.every(x=>x<2),name+' overflow '+over);
    await page.screenshot({path:path.join(out,(ipad?'pad-':chrome?'chrome-':'phone-')+name+'.png'),scale:'css'});
  };
  const resize=async (width,height)=>{await page.setViewportSize({width,height});};
  const standard=()=>ipad?resize(810,1080):resize(390,844);
  const next=async (n=1)=>{while(n--) await tap('next');};
  const travel=async id=>{await tap('map');await click('[data-do="travel"][data-id="'+id+'"]');};
  const score=async i=>assert.equal(await one('#progress b').textContent(),i+' / 8');
  const checkRoom=async title=>assert.equal(await one('#room').textContent(),title);
  const whale=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('meridian.glass-sea.v1')).whale);
  const hello=ipad?'ss':'ls';
  async function flash(pair){
    for(const beat of pair) await click('[data-beat="'+beat+'"]');
  }
  async function choose(id,index){
    await spot('calf');
    await click('[data-choice="'+index+'"]');
    assert.equal((await whale())[id],index);
    await tap('close');
  }
  async function solve(i,scoreAfter=i+1){
    await checkRoom(puzzles[i].title);
    const [x,y]=solutions[i];
    if (i===7) {
      const point=await one('#plot').evaluate(svg=>{
        const p=new DOMPoint(33+21*7,223-21*2).matrixTransform(svg.getScreenCTM());
        return {x:p.x,y:p.y};
      });
      await page.touchscreen.tap(point.x,point.y);
    } else {
      for(const [id,n] of [['x',x],['y',y]]) {
        let now=Number(await one('#val'+id).textContent());
        while(now!==n){await dial(id+(now<n?'+':'-'));now+=now<n?1:-1;}
      }
    }
    assert.equal(await page.locator('.match').count(),2);
    await shot('matched'+i);
    await tap('submit');await score(scoreAfter);
    await backdrop(['pier-done','bell-done','kelp-done','mill-done','gate-open','reef-done','trench-done','reunion'][i]);
  }
  try {
    await standard();await page.goto(url,{waitUntil:'load'});
    await one('#opening:not([hidden])').waitFor();await shot('intro');
    if(playback) {
      await tap('pause');await page.waitForTimeout(350);
      assert.match(await one('#opening').getAttribute('class'),/paused/);
      await tap('pause');
      await one('#reel .past').waitFor({timeout:12000});
      await tap('prev');
    }
    for(let i=1;i<4;i++){await tap('advance');await shot('film'+i);}
    await tap('prev');await tap('skip');
    await checkRoom('Moon Pier');await backdrop('pier');await shot('pier');
    const water=page.locator('#scene .wildlife canvas');
    assert(await water.isVisible());
    assert.equal(await water.evaluate(el=>getComputedStyle(el).pointerEvents),'none');
    assert(await water.evaluate(el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(Boolean)));
    const firstFrame=await water.evaluate(el=>el.toDataURL());
    await resize(375,667);await shot('short');
    await resize(320,568);await shot('small');
    assert.equal(await water.evaluate((el,frame)=>el.toDataURL()===frame,firstFrame),!playback,'Wildlife follows the motion setting');
    await standard();await tap('map');await shot('map');
    assert(await one('[data-id=crossing]').isDisabled());await tap('close');
    await tap('objects');await click('#content [data-id=clue]');await tap('notes');
    assert.match(await one('dialog').innerText(),/trails/);await tap('close');
    await next();await backdrop('pier-open');await shot('fuse');
    await next();await backdrop('pier-empty');await tap('kit');await tap('hold');await spot('clue');
    assert.match(await one('#radio').innerText(),/fit here/);await spot('station');await spot('station');
    await shot('bench');
    assert.equal(await page.locator('.wildlife').count(),0);
    await tap('submit');assert.match(await one('#feedback').innerText(),/Neither/);
    await op('sum');assert.match(await one('.result').innerText(),/Both letters/);
    await op('ba');assert.equal(await page.locator('.cut').count(),4);await dial('x+');await shot('combine');
    await tap('hint');await tap('hint');await tap('steps');await tap('later');await tap('later');await tap('later');await shot('steps');await tap('close');
    await page.reload();await one('.mark').waitFor();await next();
    assert.equal(await one('#valx').innerText(),'1');assert.match(await one('.result').innerText(),/x = 3/);
    await op('graph');await shot('graph');await op('graph');
    await solve(0);await shot('lit');await tap('again');await dial('x+');await tap('objects');await score(1);
    await tap('objects');await click('#content [data-id=calf]');await flash(hello);
    assert.equal((await whale()).hello,hello);
    await shot('hello');await click('[data-continue]');await click('[data-choice="0"]');await tap('close');
    await page.reload();await backdrop('pier-done');await score(1);
    assert.equal((await whale()).hello,hello);
    await next();await backdrop('bell');await choose('bell',1);await next();await op('sum');
    assert.equal(await page.locator('.cut').count(),2);await solve(1);await shot('coil');
    await travel('post');await backdrop('post');await shot('tess');
    await next(3);await backdrop('bell-empty');await next();await checkRoom('Listening Post');
    await next();await backdrop('post-done');
    await spot('calf');await flash('ll');assert.match(await one('.myLight').innerText(),/Try again/);
    await flash('sl');assert.equal((await whale()).post,0);await tap('close');
    await travel(ipad?'kelp':'mill');
    for(const [index,id] of (ipad?['kelp','mill']:['mill','kelp']).entries()){
      if(id==='kelp'){
        await choose('kelp',1);await next();await op('y');await solve(2,index+3);
        await choose('ribbon',ipad?1:0);
      }else{
        assert.equal(await page.locator('.mark[data-id=calf]').count(),0);
        await next();await op('y');await op('x');await shot('swap');await solve(3,index+3);
      }
      await next();
    }
    await checkRoom('Frost Gate');
    assert.match(await one('#radio').innerText(),ipad?/ribbon on her nose/:/kelp on your lamp/);
    await next();
    await op('a2');await op('ba');await shot('gate');
    await resize(375,667);await shot('scale-short');
    await resize(ipad?1180:844,ipad?820:390);await shot('scale-wide');
    await standard();await solve(4);await shot('key');
    await next(2);await backdrop('gate-empty');await next();await backdrop('chart');await shot('nia');
    await next();await backdrop('chart-done');await shot('chart');await next();await backdrop('reef');
    await spot('lumen');await tap('away');await spot('calf');await flash(hello);
    assert.equal((await whale()).reef,0);await tap('close');await next();
    await op('a2');await op('sum');await solve(5);
    await next(2);await op('a3');await op('b2');await op('ab');await shot('trench');
    await solve(6);await next(2);await shot('beacon');
    await resize(ipad?1024:844,ipad?768:390);await shot('plot-wide');
    assert(await page.evaluate(()=>document.querySelector('#plot').getBoundingClientRect().bottom<=document.querySelector('nav').getBoundingClientRect().top),'Graph clipped');
    await standard();
    await solve(7);await shot('ending');
    assert.match(await one('.ending').innerText(),ipad?/kept the ribbon safe/:/untie the kelp/);
    await tap('goodbye');await shot('farewell');
    assert.match(await one('.ending').innerText(),ipad?/short then short/:/long then short/);
    await tap('chart');
    await tap('chart');await click('dialog [data-do=chart][data-id="0"]');await tap('chart');await tap('chart');
    assert.match(await one('#content').innerText(),/simultaneous equations/);
    await shot('recap');await tap('close');
    await tap('notes');await click('.whaleNotes summary');await shot('notes');
    assert.match(await one('.whaleNotes').innerText(),/She remembered/);await tap('close');
    await tap('settings');await tap('labels');await tap('motion');await tap('replay');await tap('skip');await score(8);
    await page.waitForFunction(()=>!!navigator.serviceWorker.controller,{},{timeout:20000});
    // WebKit's offline emulator can reject navigation before the worker sees it.
    // Disconnect the entire origin instead when using the loopback server.
    if(chrome) await context.setOffline(true);
    else if(server.listening) {server.close();server.closeAllConnections();}
    else assert(await page.evaluate(async()=>!!(await caches.match(location.href))));
    await page.reload();await one('.mark').waitFor();await score(8);
    await spot('calf');await one('.ending img[src="./art/farewell.webp"]').evaluate(img=>img.decode());
    assert.equal((await whale()).goodbye,true);await tap('close');
    await tap('map');await shot('all');await tap('close');
    await travel('gate');await backdrop('gate-empty');
    await travel('kelp');await backdrop('kelp-done');
    await page.locator('.wildlife img[src="./art/octopus.webp"]').evaluate(img=>img.decode());
    await travel('bell');await backdrop('bell-empty');
    await require('./reset.cjs')(page,'meridian.glass-sea.v1','The Glass Sea');
    assert.deepEqual(await whale(),{});
    await score(0);await checkRoom('Moon Pier');
    assert.deepEqual(failures,[]);
    console.log('Passed',url,chrome?'Chrome':'WebKit',ipad?'tablet':'phone','8 systems, 10 sites, both branches, hints, practice, replay, saves, reset.',chrome||url.startsWith('http:')?'Offline replay passed.':'Verified cached page.');
  } catch(e){
    console.error(await page.locator('body').innerText(),failures);
    await page.screenshot({path:path.join(out,(ipad?'pad-':chrome?'chrome-':'phone-')+'failed.png')});
    throw e;
  } finally {await browser.close();}
}
function run(target) {play(target).catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());}
if(url) run(url);else server.listen(0,'127.0.0.1',()=>run('http://127.0.0.1:'+server.address().port+base));
