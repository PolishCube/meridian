// A controlled speech engine lets WebKit builds without system voices exercise the same UI.
const assert = require('node:assert/strict');
const { chromium, webkit } = require('playwright');
const server = require('../tools/serve.cjs')();

function fakeSpeech() {
  const utterances = [];
  let current;
  // Exercise the live speech fallback, even for lines with recordings.
  const play = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function() {
    if (this.src.includes('/voices/')) throw Error('Recording unavailable');
    return play.call(this);
  };
  window.spoken = [];
  window.finishSpeech = () => {
    while (current) {
      const line = current;
      current = null;
      line.onend();
    }
    return window.spoken.splice(0);
  };
  window.lateEnd = () => utterances.at(-2).onend();
  Object.defineProperty(window, 'SpeechSynthesisUtterance', {value:class {
    constructor(text) { this.text = text; }
  }});
  Object.defineProperty(window, 'speechSynthesis', {value:{
    getVoices: () => [
      {lang:'en-US',name:'Remote'}, {lang:'fr-FR',localService:true},
      {lang:'en-AU',name:'Local',localService:true}
    ],
    speak(line) {
      if (current) throw Error('Overlapping speech');
      current = line;
      utterances.push(line);
      window.spoken.push(line.text);
      if (line.voice?.name !== 'Local' || line.rate > 1 || line.pitch !== 1) window.badVoice = true;
      line.onstart();
    },
    cancel() { current = null; }
  }});
}

async function check(browser, base) {
  const page = await browser.newPage({viewport:{width:320,height:568}, reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(fakeSpeech);
  const click = selector=>page.locator(selector).first().click();
  const action = name=>click('[data-do="'+name+'"]:visible');
  const read = ()=>page.evaluate(()=>finishSpeech().join(' '));
  const games = [
    ['night-bloom', /moon lily/, /orange case/, /8 slots are equally likely/, /more than 1/],
    ['sun-kite', /winter the sun/, /orange case/, /120 centimetres across/, /too small/],
    ['last-light', /Survey complete/, /the red tool/, /3 marks.*8 marks.*more clicks/, /Try again/],
    ['forgotten-colony', /Halfway home/, /orange case/, /6 metres long and 4 metres wide/, /outside edge/],
    ['glass-sea', /pear tree/, /orange case/, /plus and minus.*ex plus why equals 7.*2 times ex plus why equals 10/, /Neither row matches/],
    ['sky-post', /bicycle bell/, /orange case/, /strength ex of at least 3/, /Your line leaves it out/]
  ];
  for (const [slug, intro, goal, puzzle, error] of games) {
    const sea = slug === 'glass-sea', sky = slug === 'sky-post';
    await page.goto(base+slug+'/');
    assert.match(await read(),intro);
    await click('#opening .listen');
    await action('advance');
    await page.evaluate(()=>lateEnd());
    assert.equal(await page.locator('#opening .listen').innerText(),'Stop');
    await action('sound');
    assert(await page.locator('#opening .listen').isDisabled());
    await read();
    await action('prev');
    assert.equal(await read(),'');
    await action('sound');
    assert.match(await read(),intro);
    await action('skip');
    assert.match(await read(),goal);
    for (let i=0;i<(sea||sky||slug==='sun-kite'||slug==='night-bloom'?4:3);i++) {
      if (i) await read();
      await action('next');
    }
    assert.match(await read(),puzzle);
    if (sky) await click('[data-move="1"]');
    else if (!sea) await page.fill('#answer','24');
    else await click('[data-dial="x+"]');
    assert.equal(await read(),'','No interruptions when editing a number');
    await click(sea||sky ? '[data-do=submit]' : '#solve [type=submit]');
    assert.match(await read(),error);
    await action('hint');
    const hint = await read();
    assert(hint.length>12);
    await click('.sheetHead .listen');
    assert.equal(await read(),hint);
    await click('#content [data-do=steps]');
    assert((await read()).length>12);
    await action('later');
    assert((await read()).length>12);
    await action('close');
    await action('settings');
    await click('#voiceSetting');
    await page.reload();
    assert.equal(await read(),'');
    await click('main .listen');
    assert((await read()).length>12,'Listen works with automatic reading off');
    await action('settings');
    assert.equal(await page.getAttribute('#voiceSetting','aria-pressed'),'false');
    await click('#voiceSetting');
    await action('close');
    await action('hint');
    await page.keyboard.press('Escape');
    await page.waitForFunction(()=>!document.querySelector('.listen.speaking'));
    assert.equal(await page.evaluate(()=>!!window.badVoice),false);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth+1));
    console.log(slug,'passed narration, replay, mute, saved settings and interruption');
  }
  const maths = await page.evaluate(async()=>{
    const {spokenText} = await import('../shared/reader.js');
    return ['1 m, 24 m², 36 m³', '10 × 3.14 ≈ 31.4', '2x − y = 4', 'I’m Pip!',
      '2 ≤ x < 7', 'x ≥ 4', 'x > −3', '1 cm, 1256 cm², 4π m², r²'].map(spokenText);
  });
  assert.deepEqual(maths,['1 metre, 24 square metres, 36 cubic metres','10 times 3.14 is about 31.4','2 times ex minus why equals 4','I’m Pip!',
    '2 is less than or equal to ex is less than 7','ex is greater than or equal to 4','ex is greater than minus 3',
    '1 centimetre, 1256 square centimetres, 4 pi square metres, r squared']);
  const attempts = await page.evaluate(async () => {
    const {reader} = await import('../shared/reader.js');
    const voices = [
      {lang:'en-US',name:'Microsoft David',localService:true,default:true},
      {lang:'en-GB',name:'Ryan Online (Natural)',localService:false},
      {lang:'en-AU',name:'Lee (Enhanced)',localService:true},
      {lang:'en-US',name:'Microsoft Zira',localService:true},
      {lang:'en-AU',name:'Karen (Premium)',localService:true}
    ];
    const names = [];
    speechSynthesis.getVoices = () => voices;
    speechSynthesis.speak = line => {
      names.push(line.voice.name);
      if (!line.voice.localService) return line.onerror({error:'network'});
      line.onstart();
      line.onend();
    };
    reader.room({speaker:'Nia',text:'Follow the whale.'}, {speaker:'Pip',text:'Try the dial.'});
    voices.splice(4,1);
    voices.splice(2,1);
    reader.room({speaker:'Mike',text:'Can you hear me?'}, {speaker:'Tess',text:'Look up.'});
    return names;
  });
  assert.deepEqual(attempts,['Karen (Premium)','Lee (Enhanced)','Ryan Online (Natural)','Microsoft David','Microsoft Zira']);
  assert.deepEqual(errors,[]);
  const unsupported = await browser.newPage({reducedMotion:'reduce'});
  await unsupported.addInitScript(()=> {
    for (const key of ['speechSynthesis','Audio']) Object.defineProperty(window,key,{value:undefined});
  });
  await unsupported.goto(base+'last-light/');
  await unsupported.click('[data-do=skip]');
  await unsupported.click('[data-do=settings]');
  assert.match(await unsupported.innerText('#voiceSetting'),/unavailable/);
}
(async()=>{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser=await (process.argv.includes('--chrome') ? chromium.launch({channel:'chrome'}) : webkit.launch());
  try { await check(browser,'http://127.0.0.1:'+server.address().port+'/meridian/'); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
