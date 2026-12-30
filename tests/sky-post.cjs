// node tests/sky-post.cjs [--chrome]
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium,webkit}=require('playwright');
const {rooms}=require('../sky-post/story.js');
const {key,route}=require('../sky-post/mission.js');
const {draft,report,solution,notation,checkValue,minimum,maximum}=require('../sky-post/maths.js');
const {once}=require('node:events');
const server=require('../tools/serve.cjs')();
const chrome=process.argv.includes('--chrome');
const answers=['x ≥ 3','x < 6','x > 4','x ≤ 5','x ≥ 6','x ≥ 4','x > −3','2 ≤ x < 7'];
const accepts=[x=>x>=3,x=>x<6,x=>x>4,x=>x<=5,x=>x>=6,x=>x>=4,x=>x>-3,x=>x>=2&&x<7];

function checkMaths() {
  assert.equal(rooms.length,8);
  for (const [i,r] of rooms.entries()) {
    assert.equal(notation(solution(r)),answers[i]);
    for (let x=-10;x<=11;x+=0.5) assert.equal(checkValue(r,x).valid,accepts[i](x),r.title);
    const attempts=[];
    for (let value=minimum(r);value<=maximum(r);value++) {
      if (i<7) for (const sign of ['<','>','≤','≥']) attempts.push([{sign,value}]);
      else for (let high=value+1;high<=maximum(r);high++)
        for (const sign of ['>','≥']) for (const right of ['<','≤'])
          attempts.push([{sign,value},{sign:right,value:high}]);
    }
    for (const marks of attempts) {
      const feedback=report(r,marks);
      assert.doesNotMatch(feedback,/undefined|NaN/);
      assert.equal(!feedback,notation(marks)===answers[i],r.title+' '+notation(marks));
    }
    assert.deepEqual(draft(r,{marks:[{sign:'?',value:999}],hint:-1}),draft(r));
  }
  assert.match(report(rooms[1],[{value:5,sign:'≤'}]),/5\.5 works/);
  // A player can travel past the spanner via the map. The guide must lead back.
  const s={here:'bridge',done:rooms.slice(0,5).map(r=>r.id),found:['coil'],used:['coil']};
  assert.equal(route(s).next().id,'fans');
  console.log('Eight solution sets and all selectable endpoints checked.');
}

async function play(browser,base) {
  const context=await browser.newContext({hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
  const page=await context.newPage(), failures=[];
  page.setDefaultTimeout(9000);
  page.on('pageerror',e=>failures.push(e.message));
  page.on('response',r=>{if (r.status()>=400) failures.push([r.status(),r.url()]);});
  const tap=selector=>page.locator(selector).last().tap();
  const act=name=>tap('[data-do="'+name+'"]:visible');
  const spot=id=>tap('.mark[data-id="'+id+'"]');
  const next=async(n=1)=>{while (n--) await act('next');};
  const resize=(width,height)=>page.setViewportSize({width,height});
  const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const shot=async name=>{
    await page.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));
    const over=await page.evaluate(()=>[document.documentElement,...document.querySelectorAll('#adventure,#content,.signs button')].some(el=>el.scrollWidth>el.clientWidth+1));
    assert(!over,'Horizontal overflow at '+name);
    await page.screenshot({path:path.join(__dirname,'bin','sky-post',(chrome?'chrome-':'webkit-')+name+'.png')});
  };
  const travel=async id=>{await act('map');await tap('[data-do="travel"][data-id="'+id+'"]');};
  const set=async (value,sign,index=0)=>{
    const row='[data-mark="'+index+'"] ';
    let v=Number((await page.textContent(row+'output')).replace('−','-'));
    while (v!==value) {
      const delta=value>v?1:-1;
      await tap(row+'[data-move="'+delta+'"]');
      v+=delta;
    }
    await tap(row+'[data-sign="'+sign+'"]');
  };
  const solve=async (i,value,sign)=>{
    assert.equal(await page.textContent('#room'),rooms[i].title);
    await set(value,sign);
    assert.equal(await page.textContent('#reading'),answers[i]);
    await shot(rooms[i].id);
    await act('submit');
    assert((await save()).done.includes(rooms[i].id));
  };
  await page.goto(base);
  await page.waitForFunction(()=>navigator.serviceWorker?.controller,null,{timeout:90000});
  if (chrome) await context.setOffline(true);
  await tap('#sky');
  await page.waitForSelector('#opening:visible');
  await shot('opening');
  await act('advance');await act('prev');await act('skip');
  await act('objects');await tap('#content [data-id=clue]');
  assert.deepEqual((await save()).seen,['tower']);
  await act('away');
  await shot('arrival');
  await spot('case');await next();
  await act('kit');await act('hold');await spot('station');await next();
  await act('submit');
  assert.match(await page.textContent('#feedback'),/larger/);
  await act('hint');await tap('#content [data-do=steps]');await act('later');await act('later');
  assert.match(await page.textContent('#content .formula'),/x ≥ 3/);
  await act('close');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.textContent('#reading'),'x < 1');
  await page.reload();await next();
  assert.equal(await page.textContent('#reading'),'x < 1');
  const plot=await page.locator('#plot svg').boundingBox();
  await page.touchscreen.tap(plot.x+plot.width*182/440,plot.y+plot.height*0.44);
  await tap('[data-sign=">"]');
  assert.equal(await page.textContent('#reading'),'x > 3');
  await act('submit');
  assert.match(await page.textContent('#feedback'),/solid dot/);
  await act('trial');
  assert.match(await page.textContent('#verdict'),/works.*excludes/);
  await page.focus('#probe');await page.keyboard.press('ArrowRight');
  assert.match(await page.textContent('#verdict'),/3\.5.*works.*includes/);
  await shot('test-value');await page.keyboard.press('Escape');
  for (const [w,h] of [[320,568],[844,390],[820,1080],[1366,768],[390,844]]) {
    await resize(w,h);await shot('radio-'+w);
  }
  await solve(0,3,'≥');
  await tap('main .stories');await page.waitForURL(base);
  assert.match(await page.innerText('#sky'),/1 \/ 8 solved/);
  await tap('#sky');await next(2);
  await solve(1,6,'<');
  await next(2);await solve(2,4,'>');
  await act('map');
  assert(await page.isDisabled('[data-id=bridge]'));
  await tap('[data-do=travel][data-id=winch]');
  await next();await solve(4,6,'≥');
  await next(2);await solve(3,5,'≤');
  await travel('bridge');await next();
  assert.equal(await page.textContent('#room'),'Engine Room');
  await next(2);await act('kit');await act('hold');await next();
  await spot('station');await next();
  await act('steps');await act('later');
  assert.match(await page.textContent('#content p'),/negative number reverses/);
  await act('close');await resize(1280,800);await solve(5,4,'≥');
  await next(2);await resize(390,844);await solve(6,-3,'>');
  await page.locator('img.background[src$="/open.webp"]').waitFor();
  await next(2);await set(2,'≥');await set(7,'≤',1);
  await act('submit');assert.match(await page.textContent('#feedback'),/open dot/);
  assert.equal((await save()).done.length,7);
  await resize(320,568);await shot('two-limits-small');
  await resize(390,844);await set(7,'<',1);
  assert.equal(await page.textContent('#reading'),answers[7]);
  await shot('landing');await act('submit');
  await page.locator('.ending').waitFor();await shot('letter');
  await tap('[data-do=reply][data-id="2"]');
  await act('review');await shot('review');await act('end');
  await act('close');
  assert.equal((await save()).done.length,8);
  await page.reload();await act('notes');
  assert.match(await page.textContent('#content'),/little plane/);
  await act('close');
  await travel('hangar');await act('again');await solve(1,6,'<');
  assert.equal(await page.textContent('#sheetTitle'),'Range confirmed');
  await act('close');
  assert.equal((await save()).reply,2);
  await tap('main .stories');await page.waitForURL(base);assert.match(await page.innerText('#sky'),/Revisit story/);
  await tap('#sky');await page.waitForSelector('main #scene .background');
  await require('./reset.cjs')(page,key,'The Sky Post');
  assert.deepEqual(failures,[]);
  console.log('Passed '+(chrome?'Chrome offline':'WebKit')+' from menu through delivery, practice and reset.');
}
(async()=>{
  checkMaths();
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const browser=await (chrome?chromium.launch({channel:'chrome'}):webkit.launch());
  try { await play(browser,'http://127.0.0.1:'+server.address().port+'/meridian/'); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
