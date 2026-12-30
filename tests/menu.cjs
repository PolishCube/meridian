const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const server = require('../tools/serve.cjs')();
const chrome = process.argv.includes('--chrome');
const output = path.join(__dirname,'bin', chrome ? 'menu-chrome' : 'menu-webkit');
const games = [
  ['ship', 'last-light', 'Docking Bay', 'meridian.the-last-light.v1', 6],
  ['colony', 'forgotten-colony', 'Landing Pad', 'meridian.forgotten-colony.v1', 8],
  ['sea', 'glass-sea', 'Moon Pier', 'meridian.glass-sea.v1', 8],
  ['kite', 'sun-kite', 'Ridge Station', 'meridian.sun-kite.v1', 10],
  ['bloom', 'night-bloom', 'Fern Gate', 'meridian.night-bloom.v1', 8],
  ['sky', 'sky-post', 'Signal Tower', 'meridian.sky-post.v1', 8]
];

async function check(browser, base) {
  const errors = [];
  const ctx = await browser.newContext({reducedMotion:'reduce', hasTouch:true});
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('response', r => { if (r.status() >= 400) errors.push([r.url(),r.status()]); });
  const pic = async name => {
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode())));
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1), name+' overflow');
    await page.screenshot({path:path.join(output, name+'.png'),fullPage:true});
  };
  const back = async () => {
    await page.locator('a.stories:visible').tap();
    await page.waitForURL(base);
    await page.waitForSelector('nav a');
  };
  await page.goto(base);
  for (const [width,height] of [[1440,900],[1280,720],[850,1100],[390,844],[320,568],[844,390]]) {
    await page.setViewportSize({width,height});
    await pic('menu-'+width);
    assert(await page.locator('nav a').evaluateAll((links,ids) => ids.every(id=>links.some(a=>a.id===id)) &&
      links.every(a => a.scrollWidth <= a.clientWidth+1 && a.scrollHeight <= a.clientHeight+1),games.map(([id])=>id)), 'missing or clipped card');
  }
  await page.setViewportSize({width:390,height:844});
  await page.focus('#help-button');
  await page.keyboard.press('Enter');
  await page.locator('dialog[open]').waitFor();
  await pic('help');
  await page.keyboard.press('Escape');
  await page.locator('dialog').waitFor({state:'hidden'});
  await page.waitForFunction(()=>!!navigator.serviceWorker?.controller, undefined, {timeout:90000});
  await page.waitForFunction(()=>document.querySelector('#offline').textContent.includes('ready to play offline'));
  console.log('Worker ready for', base);
  // Make all navigations, including the first visit to any of the games,
  // without a network. On WebKit stop the loopback server to simulate this.
  if (chrome) await ctx.setOffline(true);
  else if (server.listening) { server.close(); server.closeAllConnections(); }
  for (const [id, slug, room, key, total] of games) {
    const card = page.locator('#'+id);
    assert.match(await card.innerText(), /Start story/);
    await card.tap();
    await page.waitForURL(base+slug+'/');
    await page.locator('#opening:visible').waitFor();
    await pic('intro-'+id);
    await back();
    assert.match(await card.innerText(), /Start story/);
    await card.tap();
    await page.locator('[data-do=skip]').tap();
    await page.locator('#scene .background').waitFor();
    assert.equal(await page.locator('#room').textContent(),room);
    await pic('room-'+id);
    await page.setViewportSize({width:1366,height:800});
    await pic('wide-'+id);
    await page.locator('[data-do=next]').tap();
    await page.locator('[data-do=next]').tap();
    assert.equal(await page.locator('#count').textContent(),'1');
    const saved = await page.evaluate(key=>localStorage.getItem(key),key);
    await back();
    assert.match(await card.innerText(), /Continue/);
    assert((await card.innerText()).includes('0 / '+total));
    await card.focus();
    await page.keyboard.press('Enter');
    await page.waitForSelector('main:not([hidden])');
    assert.equal(await page.locator('#count').textContent(),'1');
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),key),saved);
    if (id === 'ship') {
      await page.locator('[data-do=next]').tap();
      await page.locator('#answer').fill('5');
      await page.locator('#solve [type=submit]').tap();
      await page.locator('img[src$="docking-bay-open.webp"]').waitFor();
    }
    await back();
    if (id === 'ship') assert((await card.innerText()).includes('1 / 6 solved'));
    await page.setViewportSize({width:390,height:844});
  }
  await pic('continue');
  for (const [id] of games) assert.match(await page.locator('#'+id).innerText(), /Continue/);
  await page.setViewportSize({width:1280,height:800});
  await pic('continue-wide');
  assert.deepEqual(errors,[]);
  console.log('Passed responsive menu, help, offline story selection, switching and independent saves');
  await ctx.close();
}
(async()=>{
  fs.mkdirSync(output,{recursive:true});
  let url=process.argv.find(arg=>arg.startsWith('https://'));
  if (!url) {
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    url = 'http://127.0.0.1:'+server.address().port+'/meridian/';
  }
  const browser=await (chrome ? chromium.launch({channel:'chrome'}) : webkit.launch());
  try { await check(browser,url); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
