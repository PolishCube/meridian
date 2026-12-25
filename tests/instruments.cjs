// Check the six displays independently of the full story playthrough in phone.cjs.
const { webkit, chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { systems, device, clues, saveKey, trialNumber, matches } = require('../last-light/mission.js');
const server = require('../tools/serve.cjs')();
const chrome = process.argv.includes('--chrome');
const remote = process.argv.find(arg => arg.startsWith('https://'));
const out = path.join(__dirname,'bin', chrome ? 'instruments-chrome' : 'instruments-webkit');

for (const value of ['x = 4', '12/3', '−12 / -3', '4,00', '+04']) {
  assert.equal(trialNumber(value),4);
  assert(matches(value,'x = 4'));
}
for (const bad of ['', '1/0', '3/2', '-1', '3.8', 'x = ', '4e0', '9'.repeat(48)]) {
  assert.equal(trialNumber(bad),null);
  assert(!matches(bad,'x = 4'));
}

// Counts before input, followed by counts for the right answer. Each track is
// checked separately so that two wrong-sized groups cannot pass by adding up.
const cases = [
  ['5',       [8],        [8],        '3 + ? = 8'],
  ['x = 8',   [8,8],      [8,8],      '? = 5 + 3'],
  ['12/3',    [12],       [12,4,4,4], '3 × ? = 12'],
  ['6.00',    [14,2],     [14,2,6,6], '2 × ? + 2 = 14'],
  ['7',       [15],       [15,7,8],   '? + (? + 1) = 15'],
  ['9',       [2,11],     [20,20],    '2 × ? + 2 = ? + 11']
];

async function check(url) {
  const browser = await (chrome ? chromium.launch({channel:'chrome'}) : webkit.launch());
  try {
    const page = await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror',error => errors.push(error.message));
    page.setDefaultTimeout(7000);
    await page.goto(url);
    const graph = page.locator('#instrument');
    const input = page.locator('#answer');
    const tracks = () => graph.locator('.track').evaluateAll(bars => bars.map(bar => bar.children.length));
    const spot = id => page.locator('#markers [data-id="'+id+'"]').click();
    const checkLayout = async label => {
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const layout = await page.evaluate(() => {
        const box = q => document.querySelector(q).getBoundingClientRect();
        return {
          top:Math.round(box('#instrument').top-box('#adventure').top),
          bottom:Math.round(box('#adventure').bottom-box('#solve .primary').bottom),
          overflow:[...document.querySelectorAll('#adventure,#instrument,#solve,.unit-group')].some(x=>x.scrollWidth>x.clientWidth+1)
        };
      });
      assert(layout.top >= -1 && layout.bottom >= -1 && !layout.overflow,label+' '+JSON.stringify(layout));
    };
    for (const [i,r] of systems.entries()) {
      const [answer,before,after,equation] = cases[i];
      const saved = {room:r.id,intro:true,muted:true,motion:false,seen:['mike'],visited:[r.id],
        used:['rae',r.activationId].filter(Boolean),solved:systems.slice(0,i).map(x=>x.id),found:[]};
      await page.evaluate(([key,state])=>localStorage.setItem(key,JSON.stringify(state)),[saveKey,saved]);
      await page.setViewportSize({width:390,height:844});
      await page.reload();
      await page.waitForSelector('#gauges > *');
      const visible = await page.locator('#gauges i').evaluateAll(items=>items.filter(i=>i.offsetWidth && i.offsetHeight).length);
      assert.equal(visible,[8,0,12,14,0,0][i]);
      await spot(clues(r)[0].id);
      assert.deepEqual(await tracks(),before);
      await spot(device(r).id);
      assert.equal(await page.locator('#reading').textContent(),equation);
      assert.deepEqual(await tracks(),before);
      assert.equal(await graph.locator('.trial').count(),0);
      if (i===0) assert.equal(await graph.locator('.fixed').count(),3);
      if (i===1) assert.equal(await graph.locator('i.water').count(),5);
      if (i===2) assert.equal(await graph.locator('.unit-group').count(),3);
      if (i===5) assert.equal(await graph.locator('.module').count(),3);
      await input.fill('9'.repeat(48));
      assert.deepEqual(await tracks(),before);
      await input.fill('9999');
      assert(await graph.locator('i').count() < 70);
      await input.fill(answer);
      assert.deepEqual(await tracks(),after);
      await page.locator('[data-do=minus]').click();
      assert.equal(await input.inputValue(),String(trialNumber(answer)-1));
      assert.match(await page.locator('#reading').textContent(),/short|apart|batteries/);
      await page.locator('[data-do=plus]').click();
      assert.deepEqual(await tracks(),after);
      for (const [width,height] of [[390,844],[320,568],[844,390],[1366,768]]) {
        await page.setViewportSize({width,height});
        await checkLayout(r.id+' at '+width);
        await page.screenshot({path:path.join(out,r.id+'-'+width+'.png')});
      }
      await input.fill('');
      assert.deepEqual(await tracks(),before);
      await input.fill(answer);
      await page.locator('#solve .primary').click();
      assert.equal(await page.locator('#progress b').textContent(),(i+1)+' / 6');
      assert.deepEqual(await tracks(),after);
      if (i===0) assert.equal(await page.locator('.door-gauge .fixed').count(),8);
      if (i===2) {
        assert.equal(await page.locator('.cell-rack .cell').count(),0);
        assert.deepEqual(await page.locator('.loaded-tray').evaluateAll(trays=>trays.map(x=>x.children.length)),[4,4,4]);
        await page.screenshot({path:path.join(out,'loaded.png')});
      }
      console.log(r.title,'passed',equation);
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
}

function run(base) {
  check(base+'last-light/').catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
}
if (remote) run(remote);
else server.listen(0,'127.0.0.1',()=>run('http://127.0.0.1:'+server.address().port+'/meridian/'));
