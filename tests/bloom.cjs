const assert = require('node:assert/strict');
const {webkit,chromium} = require('playwright');
const path = require('node:path');
const server = require('../tools/serve.cjs')();
const {problem,check,simulate,spray} = require('../night-bloom/maths.js');
const {draft,key} = require('../night-bloom/mission.js');
const chrome = process.argv.includes('--chrome');
const output = path.join(__dirname,'bin',chrome?'bloom-chrome':'bloom-webkit');

function maths() {
  const d=draft();
  const test=(id,value,again=false)=>check(id,problem(id,d,again),{...d,answer:value});
  for (const good of ['5/8','10 / 16','0.625','.625','62.5%','62.50 %']) assert.equal(test('airlock',good),'',good);
  for (const bad of ['5','3/8','5/0','0/0','62.5','0.62499','-5/-8','5e0','<img>','5/8%','/','']) assert(test('airlock',bad),bad);
  simulate(d,problem('airlock',d).slots,8,()=>d.spins/8);
  assert.equal(d.clear,5);
  assert(test('pool','0'));
  spray(d,()=>0.99);
  spray(d,()=>0);
  assert.equal(test('pool','0'), '');
  assert.equal(test('pool','100%',true), '');
  for (let n=0;n<=20;n++) {
    d.drops=Array.from({length:20},(_,i)=>i<n);
    assert.equal(test('pool',n+'/20'),'');
    assert.equal(test('pool',(100-5*n)+'%',true),'');
  }
  for (const [id,answer,alt] of [['airlock','5/8','3/8'],['bridges','East','West'],['lamps','18','15'],['lab','45%','30'],['garden','24','18']]) {
    assert.equal(test(id,answer),'');
    assert.equal(test(id,alt,true),'');
    assert(test(id,alt));
    assert(test(id,answer,true));
  }
  for (const again of [false,true]) {
    for(let mask=0;mask<512;mask++) {
      d.marks=Array.from({length:9},(_,i)=>i).filter(i=>mask&(1<<i));
      assert.equal(!test('mast','',again),mask===(again?455:219));
      assert.equal(!test('fans',again?'50%':'3/4',again),mask===(again?6:14));
    }
  }
  console.log('Passed equivalent probabilities, every mist count, signal sets, compound outcomes and all practice variants.');
}

async function play(browser,base) {
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
  const page=await ctx.newPage(), errors=[];
  page.setDefaultTimeout(9000);
  page.on('pageerror',err=>{errors.push(err.message);console.error(err.message);});
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()]);});
  const loc=s=>page.locator(s);
  const tap=s=>loc(s).first().tap();
  const action=a=>tap('[data-do="'+a+'"]:visible');
  const next=()=>action('next');
  const close=()=>action('close');
  const save=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const resize=(width,height)=>page.setViewportSize({width,height});
  const shot=async name=>{
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    const overflow=await page.evaluate(()=>['html','#adventure','#scene','.instrument','#panel','#content'].filter(s=>{
      const e=document.querySelector(s);
      return e && e.scrollWidth>e.clientWidth+1;
    }));
    assert.deepEqual(overflow,[],name+' overflow '+overflow);
    await page.screenshot({path:path.join(output,name+'.png'),fullPage:true});
  };
  const submit=async answer=>{
    if (answer!==undefined) await loc('#answer').fill(answer);
    await tap('#solve [type=submit]');
  };
  const work=async id=>{
    await loc('#scene .background[src$="/'+id+'.webp"]').waitFor();
    await shot(id+'-site');
    await next();
    await loc('[data-tool="'+id+'"]').waitFor();
    await shot(id);
    await resize(320,568);
    await shot(id+'-small');
    await resize(844,390);
    await shot(id+'-landscape');
    await resize(1366,800);
    await shot(id+'-desktop');
    await resize(390,844);
  };
  const mark=i=>tap('[data-mark="'+i+'"]');
  const solved=async id=>{
    await loc('#scene .background[src$="/'+id+'-done.webp"]').waitFor();
    await shot(id+'-done');
    await resize(320,568);
    const blocked=await loc('#markers .mark').evaluateAll(buttons => buttons.filter(b=>{
      const box=b.querySelector('span').getBoundingClientRect();
      return box.left<0 || box.right>innerWidth || buttons.some(other=>{
        if (other===b) return false;
        const r=other.querySelector('span').getBoundingClientRect();
        return box.left<r.right && box.right>r.left && box.top<r.bottom && box.bottom>r.top;
      });
    }).map(b=>b.dataset.id));
    assert.deepEqual(blocked,[],id+' marker labels');
    await resize(390,844);
  };
  await page.goto(base);
  await page.waitForFunction(()=>navigator.serviceWorker?.controller?.state==='activated',null,{timeout:90000});
  if (chrome) await ctx.setOffline(true);
  else {server.close();server.closeAllConnections();}
  await resize(1440,900);
  await shot('menu');
  await resize(390,844);
  await tap('#bloom');
  await loc('#opening:visible').waitFor();
  await shot('intro');
  await action('sound');
  for (let i=0;i<4;i++) await action('advance');
  await loc('#scene .background').waitFor();
  await shot('arrival');
  await action('map');
  assert.equal(await loc('.map button:disabled').count(),7);
  await close();
  await tap('.mark[data-id=clue]');
  assert.deepEqual((await save()).seen,['airlock']);
  await tap('.mark.gold');
  await next();
  await action('kit');
  await action('fit');
  await work('airlock');
  await tap('[data-spin="1"]');
  await tap('[data-spin="100"]');
  await submit('3/8');
  assert.match(await loc('#feedback').innerText(),/opposite/);
  await action('hint');
  await tap('#content [data-do=steps]');
  await action('later');
  await action('later');
  assert.match(await loc('#content').innerText(),/5\/8/);
  await close();
  await loc('#answer').fill('10');
  await tap('[data-symbol="/"]');
  await page.keyboard.type('16');
  assert.equal(await loc('#answer').inputValue(),'10/16');
  await submit();
  assert.equal((await save()).drafts.airlock.spins,101);
  await solved('airlock');
  await tap('.mark[data-id=moth]');
  await tap('[data-do=name][data-id=Flicker]');
  await next();
  await work('pool');
  await submit('0');
  assert.match(await loc('#feedback').innerText(),/Spray/);
  await tap('[data-spray]');
  const sample=(await save()).drafts.pool.drops;
  assert.equal(sample.length,20);
  await shot('sprayed');
  await loc('#answer').fill('1/4');
  await page.reload();
  await next();
  assert.equal(await loc('#answer').inputValue(),'1/4');
  assert.deepEqual((await save()).drafts.pool.drops,sample);
  await submit(sample.filter(Boolean).length*5+'%');
  await solved('pool');
  await action('map');
  assert.equal(await loc('.map button:enabled').count(),4);
  await tap('[data-do=travel][data-id=lamps]');
  await work('lamps');
  await submit('30');
  assert(await loc('#feedback.error').isVisible());
  await submit('18');
  await solved('lamps');
  await next();
  await work('bridges');
  await tap('[data-choice=West]');
  await submit();
  assert(await loc('#feedback.error').isVisible());
  await tap('[data-choice=East]');
  await submit();
  await solved('bridges');
  await next();
  await work('lab');
  await submit('65');
  assert.match(await loc('#feedback').innerText(),/120%/);
  await submit('45');
  await solved('lab');
  await next();
  await work('mast');
  for (const i of [0,1,3,4,6,7,8]) await mark(i);
  await submit();
  assert.match(await loc('#feedback').innerText(),/Blue Double/);
  await mark(8);
  await submit();
  await solved('mast');
  await next();
  await work('fans');
  await mark(1);await mark(2);
  await submit('3/4');
  assert(await loc('#feedback.error').isVisible());
  await mark(3);
  await submit('0.75');
  await solved('fans');
  await next();
  await work('garden');
  await loc('[data-setting="0"]').selectOption({label:'Star'});
  await loc('[data-setting="2"]').selectOption({label:'Rose'});
  await submit('9');
  assert(await loc('#feedback.error').isVisible());
  await submit('24');
  assert.equal(await loc('#sheetTitle').textContent(),'A birthday wish');
  assert.equal((await save()).done.length,8);
  assert.match(await loc('.packet svg').getAttribute('aria-label'),/Rose Star/);
  assert.match(await loc('.ending').innerText(),/Flicker steps/);
  await shot('ending');
  await close();
  await solved('garden');
  await action('notes');
  assert.equal(await loc('#content article h3').count(),8);
  assert((await loc('#content').innerText()).includes(sample.filter(Boolean).length+'/20'));
  await close();
  await action('again');
  await submit('18');
  assert.match(await loc('#sheetTitle').innerText(),/works/);
  await close();
  assert.deepEqual((await save()).drafts.garden.stamp,[2,0,2]);
  await tap('a.stories:visible');
  await loc('#bloom small').waitFor();
  assert.match(await loc('#bloom').innerText(),/Complete/);
  await tap('#bloom');
  await next();
  await close();
  await page.evaluate(()=>localStorage.setItem('meridian.glass-sea.v1','unrelated'));
  await action('settings');await action('restart');
  await tap('#content [data-do=close]');
  assert.equal((await save()).done.length,8);
  await action('map');await action('restart');await action('reset');
  await action('skip');
  const reset=await save();
  assert.deepEqual(reset.done,[]);
  assert.deepEqual(reset.drafts,{});
  assert.equal(reset.wrench,'case');
  assert.equal(reset.moth,'');
  assert.equal(reset.muted,true);
  assert.equal(await page.evaluate(()=>localStorage.getItem('meridian.glass-sea.v1')),'unrelated');
  assert.deepEqual(errors,[]);
  console.log('Passed offline Night Bloom playthrough, responsive puzzles, saved trials, hints, practice, packet and isolated reset.');
  await ctx.close();
}

(async()=>{
  maths();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await (chrome?chromium.launch({channel:'chrome'}):webkit.launch());
  try {await play(browser,'http://127.0.0.1:'+server.address().port+'/meridian/');}
  finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
