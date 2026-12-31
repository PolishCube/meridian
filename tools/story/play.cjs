const assert = require('node:assert/strict');
const path = require('node:path');

// Prefer the project's dependency. Agent runtimes can bundle Playwright with Node.
function openBrowser(chrome) {
  const location = require.resolve('playwright',{paths:[__dirname,path.dirname(process.execPath)]});
  const {webkit,chromium} = require(location);
  return chrome ? chromium.launch({channel:'chrome'}) : webkit.launch();
}

// Exercise the authored route through the actual controls, without preloading a save.
async function run(browser, base, report, phone) {
  const {slug,key,steps} = report;
  const ctx = await browser.newContext({reducedMotion:'reduce', serviceWorkers:'block', hasTouch:phone,
    viewport:phone ? {width:360,height:740} : {width:1280,height:800}});
  const page = await ctx.newPage();
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror',e => errors.push(e.message));
  page.on('response',r => { if (r.status() >= 400) errors.push(r.status() + ' ' + r.url()); });
  const saved = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)),key);
  const press = selector => phone ? page.locator(selector).tap() : page.locator(selector).click();
  const click = name => press(`[data-do="${name}"]:visible`);
  const capture = async name => {
    if (!base.shots) return;
    await page.evaluate(() => Promise.all([...document.images].map(img => img.decode())));
    await page.screenshot({path:path.join(base.shots,(phone ? 'phone-' : 'desktop-') + name + '.png'),animations:'disabled'});
  };
  const fits = async at => {
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1 &&
      [...document.querySelectorAll('#panel, #adventure, #content')].every(el => el.scrollWidth <= el.clientWidth + 1)), at + ' overflow');
  };
  let at = 'intro';
  try {
    const {rooms, shots, ending} = require(path.join(base.root,slug,'story.js'));
    await page.goto(base.url + slug + '/');
    await click('sound');
    await capture('intro');
    for (const [, , text] of shots) {
      assert.equal(await page.locator('#line p').textContent(),text);
      await page.locator('#screen img').evaluate(img => img.decode());
      await click('advance');
    }
    const solved = [];
    // The phone follows the primary button. Desktop visits branches in reverse via the map.
    const order = steps.flatMap(group => [...group].reverse());
    if (phone) {
      order.length = 0;
      while (order.length < rooms.length) {
        order.push(rooms.find(r => !order.includes(r.id) && r.needs.every(n => order.includes(n))).id);
      }
    }
    for (const id of order) {
      at = id;
      const r = rooms.find(s => s.id === id);
      const p = r.puzzle;
      await click('map');
      for (const dest of rooms) {
        assert.equal(await page.locator(`[data-do="travel"][data-id="${dest.id}"]`).isDisabled(),
          dest.needs.some(n => !solved.includes(n)), 'Map gate for ' + dest.id);
      }
      if (phone) {
        await click('close');
        if (solved.length) await click('next');
      } else await press(`[data-do="travel"][data-id="${id}"]`);
      await page.locator(`#scene .background[src="./art/${id}.webp"]`).waitFor();
      assert.equal(await page.locator('#room').textContent(),r.title);
      await fits(id);
      await capture('room-' + id);
      await click('objects');
      await press('#content [data-do="clue"]');
      assert.equal(await page.locator('#content p').textContent(),r.clue[1]);
      await click('close');
      if (r.tool) {
        await click('next');
        await click('next');
        assert.equal(await page.locator('#count').textContent(),'1');
        await page.reload();
        await page.locator('main:visible').waitFor();
        assert((await saved()).found.includes(id),'Lost tool on reload');
        await click('kit');
        await press('#content [data-do="device"]');
        assert((await saved()).used.includes(id),'Could not use tool');
      }
      await click('next');
      await capture('puzzle-' + id);
      await click('hint');
      assert.equal(await page.locator('#content p').textContent(),p.hints[0]);
      await click('close');
      await fits(id + ' puzzle');
      async function answer(value) {
        if (p.choices) return press(`[data-do="answer"][data-id="${p.choices.indexOf(value)}"]`);
        await page.locator('#answer').fill(String(value));
        await press('#solve button');
      }
      await answer(p.choices ? p.choices.find(c => c !== p.answer) : p.answer === 0 ? 1 : 0);
      assert(await page.locator('#feedback.error').isVisible(),'Wrong answer missing feedback');
      assert.deepEqual((await saved()).solved,solved);
      await answer(p.answer);
      solved.push(id);
      assert.deepEqual((await saved()).solved,solved);
      if (r.after) await page.locator(`#scene .background[src="./art/${r.after}.webp"]`).waitFor();
    }
    at = 'ending';
    await page.reload();
    await click('next');
    assert.equal(await page.locator('#sheetTitle').textContent(),ending.title);
    await page.locator('.ending img').evaluate(img => img.decode());
    await capture('ending');
    await click('close');
    await click('settings');
    await click('restart');
    await click('reset');
    await page.locator('#opening:visible').waitFor();
    assert.deepEqual((await saved()).solved,[]);
    assert.equal((await saved()).muted,true);
    assert.deepEqual(errors,[]);
  } catch (e) {
    throw Error([phone ? 'Phone' : 'Desktop',at,e.message,...errors].join(' · '));
  } finally { await ctx.close(); }
}

async function play(root,report,chrome,shots) {
  const server = require(path.join(root,'tools','serve.cjs'))();
  const browser = await openBrowser(chrome);
  try {
    await new Promise((resolve,reject) => server.once('error',reject).listen(0,'127.0.0.1',resolve));
    const url = 'http://127.0.0.1:' + server.address().port + '/meridian/';
    for (const phone of [true,false]) await run(browser,{root,url,shots},report,phone);
    return {browser:chrome ? 'Chrome' : 'WebKit', rooms:report.rooms.length, passed:true, screenshots:shots};
  } finally {
    server.close();
    server.closeAllConnections();
    await browser.close();
  }
}

module.exports = {play,openBrowser};
