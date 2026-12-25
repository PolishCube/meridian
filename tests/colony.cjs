const { webkit, chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const output = path.join(__dirname,'bin','colony');
fs.mkdirSync(output,{recursive:true});
const base = '/meridian/forgotten-colony/';
const serving = require('../tools/serve.cjs')();
const check = async url => {
  const isChrome = process.argv.includes('--chrome');
  const tablet = process.argv.find(s=>s.startsWith('--ipad='))?.split('=')[1];
  const landscape = process.argv.includes('--landscape');
  const size = {mini:[768,1024], standard:[810,1080], pro:[834,1194], large:[1024,1366]}[tablet];
  if (tablet && !size) throw Error('Choose --ipad=mini, standard, pro or large');
  const mode = tablet ? tablet+'-'+(landscape?'landscape':'portrait') : 'phone';
  const profile = tablet ? (tablet==='mini'?'iPad Mini':tablet==='standard'?'iPad (gen 7)':'iPad Pro 11')+(landscape?' landscape':'') : 'iPhone 13';
  const viewport = (turned=false,chrome=0)=>{
    const [width,height]=landscape!==turned ? [size[1],size[0]] : size;
    return {width,height:height-chrome};
  };
  const shots = tablet ? path.join(output,mode+(isChrome?'-chrome':'')) : output;
  fs.mkdirSync(shots,{recursive:true});
  const browser = await (isChrome ? chromium.launch({channel:'chrome',headless:true}) : webkit.launch({headless:true}));
  try {
    const context = await browser.newContext({...devices[profile], ...(tablet?{viewport:viewport()}:{}), deviceScaleFactor:2, reducedMotion:'reduce'});
    const page = await context.newPage();
    const cdp = isChrome && tablet ? await context.newCDPSession(page) : null;
    page.setDefaultTimeout(12000);
    const failures = [];
    page.on('pageerror', e=>{failures.push(e.message);console.error('Page error:', e.message)});
    page.on('response', r=>{if(r.status()>=400)failures.push([r.url(),r.status()])});
    const action = name=>page.locator('[data-do="'+name+'"]:visible').last();
    const tap = async name=>{
      try { await action(name).tap(); }
      catch (error) {
        console.error(await page.locator('body').innerText());
        await page.screenshot({path:path.join(shots,'failed.png'),scale:'css'});
        throw error;
      }
    };
    const spot = id=>page.locator('#scene [data-id="'+id+'"]').tap();
    const room = async name=>assert.equal(await page.locator('#room').textContent(), name);
    const backdrop = name=>page.locator('#scene .background[src="./art/'+name+'.webp"]').waitFor();
    const pic = async name=>{
      await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Viewport overflow '+name);
      if(tablet){
        const report = await page.evaluate(()=>{
          const $=s=>document.querySelector(s);
          const rect=s=>$(s).getBoundingClientRect();
          const overflow = ['#adventure','#content','#scene','#tools'].filter(s=>$(s) && $(s).scrollWidth>$(s).clientWidth+1);
          const issues = [];
          if(!$('#opening').hidden){
            if(rect('.controls').bottom>innerHeight+1) issues.push('film controls');
          } else if(!$('#sheet').open) {
            for(const s of ['#panel .primary','#radio','#tools','#drawing','.location']) {
              if(!$(s) || !$(s).clientHeight) continue;
              const {top,bottom}=rect(s);
              const floor=Math.min(rect('#adventure').bottom,rect('nav').top);
              if(bottom>floor+1) issues.push(s+' below by '+Math.round(bottom-floor));
              if(top<rect('#adventure').top-1) issues.push(s+' above by '+Math.round(rect('#adventure').top-top));
            }
          }
          return {overflow,issues};
        });
        assert.deepEqual(report.overflow,[],name+' horizontal overflow in '+report.overflow.join());
        assert.deepEqual(report.issues,[],mode+' '+name+' '+report.issues.join(', '));
      }
      await page.screenshot({path:path.join(shots,'col-'+name+'.png'),scale:'css'});
    };
    const pick = id => page.locator('[data-tool="'+id+'"]').tap();
    const next = async (n=1)=> {while(n--) await tap('next');};
    const travel = async id => {await tap('map'); await page.locator('[data-do=travel][data-id="'+id+'"]').tap()};
    const send = ()=>page.locator('#solve [type=submit]').tap();
    const score = async n=>assert.equal(await page.locator('#progress b').textContent(),n+' / 8');
    const answer = async (value,n,trap='0')=>{
      if (tablet) await page.locator('#answer').tap();
      await page.fill('#answer',trap);
      await send();
      await page.waitForSelector('#reading.error:not(:empty)',{timeout:2000});
      if (tablet) await page.locator('#answer').tap();
      await page.fill('#answer',value);
      await send();
      await score(n);
    };
    await page.goto(url);
    await page.waitForSelector('#opening:not([hidden])');
    await pic('intro');
    for(let n=1;n<5;n++){await tap('advance');await pic('film'+n);}
    assert.equal(await page.locator('#screen img').getAttribute('src'),'./art/approach.webp');
    await tap('prev'); await tap('skip');
    await room('Landing Pad');
    await backdrop('landing');
    await pic('landing');
    await page.setViewportSize(tablet?viewport(false,100):{width:390,height:664});
    await pic('short');
    assert.ok(await page.evaluate(()=>document.querySelector('#panel .primary').getBoundingClientRect().bottom<=document.querySelector('nav').getBoundingClientRect().top));
    await tap('map'); await pic('map');
    assert.ok(await page.locator('[data-do=travel][data-id=dome]').isDisabled());
    await tap('close'); await spot('landing-case');
    await backdrop('landing-open');await pic('landing-open');
    await next();await backdrop('landing-empty');await pic('landing-empty');
    await tap('kit');await tap('hold');await spot('landing-log');
    assert.match(await page.locator('#radio').textContent(),/fit/);
    await spot('rim');await pic('blueprint');
    await pick('advance');await page.fill('#answer','17');
    if(tablet){
      await page.setViewportSize(viewport(true,100));
      await pic('rotated');
      assert.equal(await page.locator('#answer').inputValue(),'17');
      await page.setViewportSize(viewport(false,100));
    }
    await page.reload();await backdrop('landing-empty');await next();
    assert.equal(await page.locator('#answer').inputValue(),'17');
    assert.match(await page.locator('#drawing').textContent(),/1 m laid/);
    await pick('tape');
    const drag = async (x,y,a,b)=>{
       const box=await page.locator('#drawing').boundingBox();
       if(cdp){
         const touch = (type,t)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{
           x:box.x+box.width*(x+(a-x)*t)/800,y:box.y+box.height*(y+(b-y)*t)/440
         }]});
         await touch('touchStart',0);
         for(let i=1;i<=16;i++)await touch('touchMove',i/16);
         await touch('touchEnd',1);
         return;
       }
       const move=(x,y,steps=1)=>page.mouse.move(box.x+box.width*x/800,box.y+box.height*y/440,{steps});
       await move(x,y);await page.mouse.down();await move(a,b,14);await page.mouse.up();
    };
    await drag(185,52,615,52);
    assert.match(await page.locator('#drawing').textContent(),/Tape\s*·\s*6 m/);
    await pick('tape');await tap('hint');await tap('steps');await tap('later');await tap('later');await pic('sketch');await tap('close');
    await answer('20 m',1,'24');
    await backdrop('landing-done');await pic('landing-done');
    await next(2);await room('Relay Hut');await pic('tess');
    await next();await room('Tram Stop');await backdrop('tram');await pic('tram');
    await spot('tram-case');await next();await backdrop('tram-empty');await pic('tram-empty');
    await next(2);await room('Relay Hut');await pic('tess-fixed');
    assert.match(await page.locator('#radio').textContent(),/brake/);
    await next();await room('Greenhouse');await backdrop('greenhouse');await pic('greenhouse');
    await spot('bed');
    if(tablet) {
      const box=await page.locator('#drawing').boundingBox();
      const tile=()=>page.touchscreen.tap(box.x+box.width*.5,box.y+box.height*.45);
      await tile();assert.match(await page.locator('#drawing').textContent(),/1 m² tiled/);
      await tile();assert.match(await page.locator('#drawing').textContent(),/0 m² tiled/);
    }
    await drag(180,105,605,105);
    assert.match(await page.locator('#drawing').textContent(),/5 m² tiled/);
    await pic('tiles');await answer('15 m^2',2,'15 m');
    await backdrop('greenhouse-done');await pic('greenhouse-done');
    await next(2);await room('Habitat');await pick('w+');await pic('wall');await answer('18/3',3,'54');
    await next(4);await room('Solar Farm');await pick('advance');await pic('solar');await answer('20',4,'40');
    await next(2);await room('School Lift');await pic('nia');
    await page.reload();await page.waitForSelector('#scene .mark');
    await room('School Lift');
    await next(2);await room('Research Station');await pick('advance');await pic('lab');await answer('29',5,'35');
    await next(4);await room('Supply Depot');await pick('advance');await pick('advance');await pic('crates');await answer('36',6,'12');
    await next(4);await room('School Lift');await pic('plans');
    assert.match(await page.locator('#radio').textContent(),/Central Dome/);
    await next(2);await room('Water Reservoir');for(let i=0;i<4;i++)await pick('advance');
    await tap('plus');assert.equal(await page.locator('#answer').inputValue(),'0.1');
    await pic('tank');await answer('31,4',7,'78.5');
    await next(2);await room('Central Dome');
    await send();assert.match(await page.locator('#reading').textContent(),/8 m/);
    await drag(687,143,400,242);await pic('orchard');
    assert.match(await page.locator('#drawing').textContent(),/24 \/ 24/);
    await send();await score(8);await pic('end');
    assert.match(await page.locator('#content').textContent(),/every morning/);
    await page.reload();await page.waitForSelector('dialog[open]');await tap('close');
    await tap('notes');await tap('replay');await tap('skip');await room('Central Dome');
    await require('./reset.cjs')(page,'meridian.forgotten-colony.v1','The Forgotten Colony');
    await room('Landing Pad');await score(0);
    await page.setViewportSize(tablet?{width:507,height:924}:{width:320,height:568});await pic('small');
    await travel('tram');await next(2);await next();await room('Landing Pad');
    await page.setViewportSize(tablet?viewport(true):{width:844,height:390});await pic('turned');
    await page.setViewportSize(tablet?viewport():{width:1320,height:810});await pic('wide');
    await next(3);await answer('20',1);await next();await room('Relay Hut');
    await next();assert.match(await page.locator('#radio').textContent(),/brake/);
    const supportsWorker = await page.evaluate(()=>!!navigator.serviceWorker);
    if(supportsWorker && (isChrome || serving.listening)){
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:30000});
      if (isChrome) await context.setOffline(true);
      else {
        serving.close();
        serving.closeAllConnections();
      }
      await page.reload();await page.waitForSelector('#scene .mark');
      await tap('map');await page.locator('[data-do="travel"][data-id="tram"]').tap();
      await room('Tram Stop');
      await backdrop('tram-empty');
      await page.locator('.background').evaluate(img=>img.decode());
      if (isChrome) await context.setOffline(false);
      console.log('Offline reload and travel passed');
    }
    assert.deepEqual(failures,[]);
    console.log('Passed',mode, isChrome?'Chrome':'WebKit',url,'all eleven sites, crew, geometry, save, controls, layout.');
    if (process.argv.includes('--playback')) {
      await context.setOffline(false);
      await page.setViewportSize(tablet?viewport(false,100):{width:390,height:750});
      await tap('settings');await tap('motion');await tap('replay');
      const ship = page.locator('#screen img').last();
      const position = () => ship.evaluate(el=>getComputedStyle(el).transform);
      const start = await position();
      await page.waitForTimeout(400);
      assert.notEqual(await position(),start);
      await tap('pause');
      await page.waitForTimeout(160);
      const paused = await position();
      await page.waitForTimeout(400);
      assert.equal(await position(),paused);
      await tap('pause');
      for(let shot=1;shot<5;shot++)
        await page.waitForSelector('.shot'+shot,{timeout:14000});
      await page.waitForSelector('main:not([hidden])',{timeout:14000});
      console.log('Playback, pause and automatic return passed');
    }
  } finally { await browser.close(); }
};
(async()=>{
  try {
    let url = process.argv.find(x=>x.startsWith('https://'));
    if(!url){
      await new Promise(resolve=>serving.listen(0,'127.0.0.1',resolve));
      url = 'http://127.0.0.1:'+serving.address().port+base;
    }
    await check(url);
  } finally {serving.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
