const {webkit,chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const reset=require('./reset.cjs');
const server=require('../tools/serve.cjs')();
const chrome=process.argv.includes('--chrome');
const key='meridian.sun-kite.v1';
const out=path.join(__dirname,'bin',chrome?'kite-chrome':'kite-webkit');
const answers=[
  ['ridge','60','60','120'], ['cable','6.28','2π','3.14'], ['tram','6','6','157'],
  ['tower','1.5','1.5','3'], ['loft','50.24','16π','25.12'], ['arch','15.7','5π','31.4'],
  ['outline','25.7','10+5π','15.7'], ['sail','12.56','4π','50.24'],
  ['ring','25.12','8π','12.56'], ['beacon','125.6','40π','400'], ['launch','113.04','36π','6']
];
async function maths() {
  const {lesson,check}=await import('../sun-kite/circles.js');
  const {rooms}=await import('../sun-kite/story.js');
  const {diagram}=await import('../sun-kite/diagrams.js');
  for (const [id,value,symbolic,wrong] of answers) {
    const l=lesson(rooms.find(r=>r.id===(id==='outline'?'arch':id)),id==='outline'?1:0);
    for (const s of [value,value.replace('.',','),symbolic,symbolic.replace('π',' pi')])
      assert.equal(check(l,s),'',id+' should accept '+s);
    for (const s of ['',wrong,'1e1','Infinity','0','-1','3..4','π2','<img>','3.14+π','+','π+'])
      assert(check(l,s),id+' should reject '+s);
    l.views.forEach((name,i)=>assert(!/undefined|NaN/.test(diagram(l,i)),id+' '+name));
  }
  console.log('Passed 11 measurements, exact and decimal forms, invalid values and diagram views.');
}
async function play(browser,base) {
  const context=await browser.newContext({hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:844}});
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(7500);
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if (r.status()>=400) errors.push([r.status(),r.url()]);});
  const loc=s=>page.locator(s);
  const action=name=>loc('[data-do="'+name+'"]:visible').first().tap();
  const next=()=>action('next');
  const getSave=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  const viewport=(width,height)=>page.setViewportSize({width,height});
  const shot=async name=>{
    await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
    const overflow=await page.evaluate(()=>['html','#adventure','#scene','#panel','dialog[open] #content'].filter(s=>{
      const n=document.querySelector(s);return n && n.scrollWidth>n.clientWidth+2;
    }));
    assert.deepEqual(overflow,[],name+' overflow '+overflow);
    await page.screenshot({path:path.join(out,name+'.png'),fullPage:true});
  };
  await page.goto(base);
  await page.waitForFunction(()=>navigator.serviceWorker?.controller?.state==='activated',null,{timeout:90000});
  if (chrome) await context.setOffline(true);
  for (const [w,h] of [[1366,768],[1024,768],[820,1180],[844,390],[320,568],[390,844]]) {
    await viewport(w,h);
    await shot('menu-'+w);
  }
  await loc('#kite').tap();
  await loc('#opening:not([hidden])').waitFor();
  await shot('opening');
  await action('advance');await action('prev');await action('skip');
  await loc('#scene .background').waitFor();
  await shot('first');
  await viewport(1366,768);await shot('first-wide');
  await action('objects');await loc('#content [data-id=clue]').tap();
  await action('away');await action('map');
  assert.equal(await loc('.map button:disabled').count(),9);
  await action('close');
  await loc('.mark.gold').tap();await next();
  await action('kit');await action('hold');await loc('.mark.gold').tap();
  await next();
  await viewport(390,844);
  let count=0;
  // WebKit follows the gold button. Chrome takes the reel early and
  // chooses the sail first, before returning to light the arch.
  const route=answers.slice();
  if (chrome) route.splice(5,0,...route.splice(7,1));
  for (const [id,value,symbolic,wrong] of route) {
    const site=id==='outline'?'arch':id;
    if (id!=='ridge' && id!=='outline') {
      for(let i=0;i<6 && !(await loc('#answer').count());i++) await next();
    }
    assert.equal((await getSave()).here,site);
    await loc('#answer').waitFor();
    if (chrome && id==='loft') {
      await action('objects');
      await loc('.mark[data-id=case]').tap();
      await next();await action('kit');await action('hold');
      assert.match(await loc('[data-do=next]').innerText(),/Put away/);
      await next();await next();
    }
    await shot(id);
    if (id==='ridge') {
      await viewport(320,568);await shot('small');
      await viewport(844,390);await shot('landscape');
      await viewport(1366,768);await shot('wide');
      await viewport(390,844);
    }
    const views=loc('[data-view]');
    for(let i=1;i<await views.count();i++) {
      await views.nth(i).tap();
      assert.equal(await views.nth(i).getAttribute('aria-pressed'),'true');
      await shot(id+'-'+i);
    }
    await loc('#answer').fill(wrong);
    await loc('#solve button[type=submit]').tap();
    assert.ok(await loc('#reading.error').innerText(),id);
    assert.equal((await getSave()).done.length,count);
    await action('hint');await loc('#content [data-do=steps]').tap();
    await action('later');await action('later');await action('earlier');await action('close');
    if (id==='cable'||id==='outline') {
      await page.reload();
      await next();
      assert.equal(await loc('#answer').inputValue(),wrong);
      if(id==='outline') assert.match(await loc('#question').innerText(),/straight rail/);
    }
    if (id==='cable') {
      await loc('#answer').fill('2');
      await loc('[data-symbol="π"]').tap();
      assert.equal(await loc('#answer').inputValue(),'2π');
    } else if (id==='tower') {
      await action('calc');
      for(const k of '9.42÷π÷2') await loc('[data-key="'+k+'"]').tap();
      await loc('#useResult').tap();
      assert.equal(await loc('#answer').inputValue(),value);
    } else await loc('#answer').fill(chrome?symbolic:value);
    await loc('#answer').press('Enter');
    if (id!=='arch') count++;
    assert.equal((await getSave()).done.length,count,'solved '+id);
    if (id==='loft') {
      await action('map');await shot('fork');
      assert(await loc('.map [data-id=ring]').isDisabled());
      if (chrome) await loc('.map [data-id=sail]').tap();
      else await action('close');
    }
    if (id==='ring') await viewport(1280,720);
  }
  await loc('.ending').waitFor();
  await shot('ending');
  await action('lab');
  assert.match(await loc('#comparison').innerText(),/452.16 m²/);
  await loc('#size').fill('5');
  assert.match(await loc('#comparison').innerText(),/314 m²/);
  await viewport(320,568);
  await shot('lab');
  await action('close');
  await action('notes');await shot('notebook');await action('close');
  await loc('a.stories:visible').tap();
  await page.waitForURL(base);
  await loc('#kite').getByText('Revisit story').waitFor();
  await loc('#kite').tap();await action('map');
  await loc('.map [data-id=tram]').tap();await action('again');
  await loc('#answer').fill('6');
  await loc('#solve button[type=submit]').tap();
  await action('close');
  assert.equal((await getSave()).done.length,10);
  await viewport(390,844);
  await reset(page,key,'The Sun Kite');
  assert.deepEqual(errors,[]);
  console.log('Passed '+(chrome?'offline Chrome':'WebKit')+' playthrough, device layouts, staged hints, calculator, drafts, map, review, ending and isolated reset.');
  await context.close();
}
(async()=>{
  await maths();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await (chrome?chromium.launch({channel:'chrome'}):webkit.launch());
  try { await play(browser,'http://127.0.0.1:'+server.address().port+'/meridian/'); }
  finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
