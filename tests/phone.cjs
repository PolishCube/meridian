const { webkit, chromium, devices } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../last-light');
const output = path.join(__dirname,'bin',process.argv.includes('--ipad') ?
  (process.argv.includes('--chrome') ? 'ipad-chrome' : 'ipad-webkit') : '');
fs.mkdirSync(output,{recursive:true});
const base = '/meridian/last-light/';
const serving = require('../tools/serve.cjs')();
const check = async url => {
  const isChrome = process.argv.includes('--chrome');
  const ipad = process.argv.includes('--ipad');
  const browser = await (isChrome ? chromium.launch({channel:'chrome',headless:true}) : webkit.launch({headless:true}));
  try {
    const device = devices[ipad ? 'iPad Pro 11' : 'iPhone 13'];
    const userAgent = ipad && isChrome ? devices['Desktop Safari'].userAgent :
      isChrome ? devices['Pixel 5'].userAgent : device.userAgent;
    const context = await browser.newContext({...device, userAgent, deviceScaleFactor:2, reducedMotion:'reduce'});
    const page = await context.newPage();
    // Observe decoded clips while leaving the browser's audio graph and playback intact.
    await page.addInitScript(ipad => {
      window.played = [];
      if (ipad) {
        Object.defineProperties(navigator,{
          platform:{value:'MacIntel'},maxTouchPoints:{value:5},standalone:{value:true},
          audioSession:{value:{type:'auto'}}
        });
      }
      const play = HTMLMediaElement.prototype.play;
      HTMLMediaElement.prototype.play = function () {
        if (window.stallTest && this.src.endsWith('/restored.wav')) {
          window.stallTest = false;
          return new Promise(()=>{});
        }
        if (window.rejectTest && this.src.endsWith('/restored.wav')) {
          window.rejectTest = false;
          return Promise.reject(new DOMException('Blocked','NotAllowedError'));
        }
        // WebKit can finish a short effect without dispatching "playing".
        if (!this.loop || this!==window.ship)
          this.addEventListener(this.loop?'playing':'ended',()=>window.played.push({loop:this.loop,duration:this.duration,src:this.src}),{once:true});
        if (this.loop) window.ship = this;
        return play.call(this);
      };
      window.audioRunning = () => window.ship ? !window.ship.paused : window.soundContext?.state==='running';
      if (!window.AudioContext) return;
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.context instanceof AudioContext) {
          window.played.push({loop:this.loop, duration:this.buffer.duration});
          if (this.loop) window.shipSource = this;
          window.soundContext = this.context;
        }
        return start.apply(this,args);
      };
    },ipad);
    page.setDefaultTimeout(6000);
    const failures = [];
    page.on('pageerror', e=>{failures.push(e.message);console.error('Page error:', e.message)});
    page.on('response', r=>{if(r.status()>=400)failures.push([r.url(),r.status()])});
    const action = name=>page.locator('[data-do="'+name+'"]:visible').last();
    const tap = async name=>{
      try { await action(name).tap(); }
      catch (error) {
        console.error(await page.locator('body').innerText());
        await page.screenshot({path:path.join(output,'failed.png'),scale:'css'});
        throw error;
      }
    };
    const spot = id=>page.locator('#scene [data-id="'+id+'"]').tap();
    const room = async name=>assert.equal(await page.locator('#room').textContent(), name);
    const pic = async name=>{
      await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Viewport overflow '+name);
      await page.screenshot({path:path.join(output,name+'.png'),scale:'css'});
    };
    await page.goto(url);
    await page.waitForSelector('#opening:not([hidden])');
    await pic('intro');
    await tap('sound');
    await page.reload();
    await page.getByRole('button',{name:'Unmute sound'}).waitFor();
    await tap('advance');
    assert.deepEqual(await page.evaluate(()=>window.played),[]);
    await tap('sound');
    await page.waitForFunction(()=>window.played.some(c=>c.loop) && window.audioRunning());
    const buffered = await page.evaluate(()=>!!window.AudioContext);
    if (buffered) {
      // Render the actual clip and loop settings across the join. Every sample
      // must come from the tail or head of the WAV, with no silent padding.
      assert(await page.evaluate(async()=>{
        const ship = window.shipSource;
        if (!ship || window.ship) return false;
        const {buffer} = ship, frames = 4096;
        const offline = new OfflineAudioContext(1,frames*2,buffer.sampleRate);
        const source = offline.createBufferSource();
        source.buffer = buffer;
        source.loop = ship.loop;
        source.loopStart = ship.loopStart;
        source.loopEnd = ship.loopEnd;
        source.connect(offline.destination);
        source.start(0,(buffer.length-frames)/buffer.sampleRate);
        const audio = (await offline.startRendering()).getChannelData(0);
        const samples = buffer.getChannelData(0);
        return audio.every((v,i)=>Math.abs(v-samples[(samples.length-frames+i)%samples.length])<1e-5);
      }),'Ship loop must play straight through the WAV boundary');
      console.log('Buffered ship loop passed the sample check');
    }
    if (ipad) {
      await page.waitForFunction(()=> (window.ship || window.soundContext).currentTime>0);
      assert.equal(await page.evaluate(()=>navigator.audioSession.type),'playback');
      assert(await action('sound').locator('span').isVisible());
      await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));
      await page.waitForFunction(()=>!window.audioRunning());
      await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      await page.waitForFunction(()=>window.audioRunning());
    }
    await pic('mike-film');
    await tap('advance');
    await pic('rae-film');
    await tap('advance');
    await pic('light-film');
    await tap('advance');
    await pic('tool-film');
    await tap('prev'); await tap('skip');
    await room('Docking Bay'); await pic('dock');
    await tap('settings'); await tap('sound');
    await page.waitForFunction(()=>!window.audioRunning());
    assert(await action('test-sound').isDisabled());
    await tap('sound');
    await page.waitForFunction(()=>window.audioRunning());
    assert.equal(await page.evaluate(()=>window.played.filter(c=>c.loop).length),1);
    if (ipad && !buffered) {
      await page.evaluate(()=>window.rejectTest=true);
      await tap('test-sound');
      const retry = page.locator('#soundStatus').filter({hasText:/try again/i});
      await retry.waitFor();
      await page.evaluate(()=>window.stallTest=true);
      await tap('test-sound');
      await retry.waitFor({timeout:8000});
    }
    const effectsBefore = await page.evaluate(()=>window.played.filter(c=>!c.loop).length);
    await tap('test-sound');
    await page.waitForFunction(n=>window.played.filter(c=>!c.loop).length>n,effectsBefore);
    assert.match(await page.locator('#soundStatus').textContent(),/Listen for a chime/);
    if (ipad && !buffered) {
      assert(await page.evaluate(n=>window.played.filter(c=>!c.loop).slice(n).some(c=>c.src?.endsWith('restored.wav')),effectsBefore));
      console.log('Recovered after rejected and stalled playback');
    }
    await pic('settings');
    console.log('Sound test, mute and resume passed',ipad?'(iPad emulation)':'');
    await tap('close');
    await tap('map'); await pic('map'); await tap('close');
    const background = page.locator('#scene .background');
    const dock = await background.elementHandle();
    await spot('docking-exit'); await room('Docking Bay');
    await tap('dismiss');
    assert(await background.evaluate((img,original)=>img===original && img.naturalWidth>0,dock),
      'Inspecting an object and dismissing it must keep the painted background');
    // Hold back one room variant while the player takes and uses the tool.
    await page.evaluate(()=>{
      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = function() {
        if (!this.src.endsWith('/docking-bay-unlocked.webp')) return decode.call(this);
        HTMLImageElement.prototype.decode = decode;
        return decode.call(this).then(()=>new Promise(resolve=>{window.finishImage = resolve}));
      };
    });
    await tap('next'); await tap('next');
    await page.waitForFunction(()=>!!window.finishImage);
    assert(await background.evaluate((img,original)=>img===original,dock),'Picture disappeared during decode');
    await tap('kit'); await tap('hold'); await spot('linkage-plate');
    assert.match(await page.locator('#radio').textContent(),/fit/);
    await spot('clamp-crank');
    await page.waitForSelector('#scene .background[src$="docking-bay.webp"]');
    await page.evaluate(()=>window.finishImage());
    await pic('equation');
    assert.match(await background.getAttribute('src'),/docking-bay\.webp$/,'A late decode replaced the newest artwork');
    console.log('Stable room selections and delayed artwork passed');
    async function answer(value, score) {
      await page.fill('#answer','0');
      await page.locator('#solve [type=submit]').tap();
      assert.match(await page.locator('#reading').textContent(),/Try again/);
      await page.fill('#answer',value);
      await page.locator('#solve [type=submit]').tap();
      assert.equal(await page.locator('#progress b').textContent(),score+' / 6');
    }
    await tap('plus');await tap('plus');await tap('minus');
    await spot('linkage-plate'); await spot('clamp-crank');
    assert.equal(await page.inputValue('#answer'),'1');
    await tap('hint'); await tap('hint'); await tap('steps'); await tap('later');await pic('steps');await tap('close');
    await answer('5',1);
    // The repaired doorway replaces the wheel. Tapping inside it must now lead to Mike.
    await page.locator('#scene .background[src$="docking-bay-open.webp"]').waitFor();
    const bay = await page.locator('#scene').boundingBox();
    await page.locator('#scene').tap({position:{x:bay.width*.26,y:bay.height*.46}});
    await room('Lookout'); await pic('lookout');
    await page.waitForFunction(()=>new Set(window.played.filter(c=>!c.loop).map(c=>c.duration)).size === 5)
      .catch(async error => {
        console.error('Clips heard',await page.evaluate(()=>window.played));
        throw error;
      });
    assert.equal(await page.locator('.captain').count(),0);
    await tap('next'); await tap('next'); await room('Galley'); await tap('next');await pic('rae');
    await tap('next'); await room('Med Bay'); await tap('next'); await tap('next');await pic('medbay');
    await page.reload(); await room('Med Bay'); assert.equal(await page.locator('#count').textContent(),'2');
    await tap('next'); await tap('next'); await pic('helm');
    await tap('next'); await room('Coolant Lab'); await tap('next'); await answer('x = 8',2);
    await tap('next'); await tap('next');await tap('next'); await room('Shield Workshop');
    await tap('next'); await answer('12/3',3);
    await tap('next'); await room('Signal Array'); await tap('next'); await answer('6.00',4);
    await tap('next'); await room('Cargo Hold'); await tap('next'); await answer('7',5);
    await spot('cargo-exit');await room('Reactor Core');await tap('next');await room('Cargo Hold');
    await tap('next'); await tap('next');await tap('next');await tap('next');
    await room('Reactor Core'); await pic('reactor');
    await tap('steps');
    const modules = await page.locator('.diagram .tiles b').evaluateAll(tiles=>tiles.map(t=>[t.offsetWidth,t.offsetHeight]));
    assert.equal(modules.length,3);
    assert.deepEqual(modules,[modules[0],modules[0],modules[0]]);
    await tap('close'); await answer('9',6);await pic('finale');
    assert.equal(await page.locator('#sheetTitle').textContent(),'Lumen is home');
    assert.match(await page.locator('.captain').textContent(),/Captain Vega.*algebra/s);
    const controlsVisible = async () => assert(await page.locator('#content .controls').evaluate(el =>
      el.getBoundingClientRect().bottom <= innerHeight+1),'Review controls need scrolling');
    await controlsVisible();
    const checkReview = async (equation, text) => {
      assert.equal(await page.locator('.review .equation').textContent(),equation);
      assert.match(await page.locator('.review').textContent(),text);
      assert(await page.locator('#content').evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Review runs off the screen');
      await controlsVisible();
    };
    await tap('review'); await checkReview('3 + x = 8',/clicks/); await pic('crankReview');
    await tap('review'); await checkReview('x = 5',/3 \+ 5 = 8/); await pic('crankAnswer');
    await page.getByRole('button',{name:'Back',exact:true}).tap();
    await checkReview('3 + x = 8',/both sides/);
    await tap('review'); await tap('review');
    await checkReview('3x = 12',/x \+ x \+ x/); await pic('trayReview');
    await tap('review'); await checkReview('3x = 12',/pile/); await pic('piles');
    assert.equal(await page.locator('.diagram .tiles i').count(),12);
    await page.setViewportSize({width:320,height:568}); await pic('pilesSmall'); await controlsVisible();
    await tap('review'); await checkReview('x = 4',/4 \+ 4 \+ 4 = 12/); await pic('reviewEnd');
    await page.getByRole('button',{name:'Back aboard the Meridian'}).tap();
    await room('Reactor Core'); await tap('next'); await tap('review');
    await checkReview('3 + x = 8',/clicks/);
    await page.getByRole('button',{name:'Back',exact:true}).tap();
    assert.equal(await page.locator('#sheetTitle').textContent(),'Lumen is home');
    await page.setViewportSize({width:390,height:844});
    await page.reload(); await tap('review'); await checkReview('3 + x = 8',/clicks/);
    await tap('close');await tap('notes');await tap('replay');await tap('skip');await room('Reactor Core');
    await tap('settings'); await tap('sound'); await tap('close');
    await require('./reset.cjs')(page,'meridian.the-last-light.v1','The Last Light');
    await tap('settings'); await page.getByRole('button',{name:'Unmute sound'}).tap(); await tap('close');
    assert.equal(await page.locator('#progress b').textContent(),'0 / 6');
    await room('Docking Bay');
    await page.setViewportSize({width:320,height:568});await pic('small');
    await spot('dock-lift'); await room('Galley');
    await tap('next');await tap('next');await tap('next');await tap('next');await tap('next');await tap('next');await tap('next');
    await room('Docking Bay');
    await page.setViewportSize({width:844,height:390});await pic('landscape');
    await page.setViewportSize({width:1320,height:810});await pic('wide');
    if (ipad && buffered) {
      // Simulate an installed iOS app that never finishes resuming Web Audio.
      await page.evaluate(()=>{
        window.soundContext.resume = ()=>new Promise(()=>{});
        window.dispatchEvent(new Event('pagehide'));
      });
      await page.waitForFunction(()=>!window.audioRunning());
      await page.evaluate(()=>window.dispatchEvent(new Event('pageshow')));
      await page.waitForFunction(()=>window.ship?.currentTime>0 && window.soundContext.state==='closed');
      console.log('Direct playback recovered after Web Audio stalled');
    }
    const supportsWorker = await page.evaluate(()=>!!navigator.serviceWorker);
    if(supportsWorker && (isChrome || serving.listening)){
      await page.waitForFunction(()=>!!navigator.serviceWorker.controller,undefined,{timeout:30000});
      if (isChrome) await context.setOffline(true);
      else {
        serving.close();
        serving.closeAllConnections();
      }
      await page.reload();await page.waitForSelector('#scene .mark');
      await tap('map');await page.locator('[data-do="travel"][data-id="galley"]').tap();
      await room('Galley');
      // Verify the entire audio cache even on Windows WebKit, where the native
      // media player bypasses service workers and only accepts network URLs.
      const offline = await page.evaluate(async()=>{
        const files = ['ship','inspect','tool','door','retry','restored'];
        const available = await Promise.all(files.map(async name=>{
          const response = await fetch('./audio/'+name+'.wav');
          const data = await response.arrayBuffer();
          return response.ok && data.byteLength > 44 && new DataView(data).getUint32(0) === 0x52494646;
        }));
        return {cached:available.every(Boolean),webAudio:!!window.AudioContext};
      });
      assert(offline.cached,'All sound files must be available offline');
      const ranges = await page.evaluate(async()=>{
        const results = [];
        for (const range of ['bytes=0-1','bytes=2-3','bytes=-8','bytes=4-']) {
          const r = await fetch('./audio/ship.wav',{headers:{Range:range}});
          const bytes = await r.arrayBuffer();
          results.push([r.status,r.headers.get('content-range'),bytes.byteLength,
            bytes.byteLength===2 ? new TextDecoder().decode(bytes) : '']);
        }
        return results;
      });
      const size = fs.statSync(path.join(root,'audio','ship.wav')).size;
      assert.deepEqual(ranges,[[206,'bytes 0-1/'+size,2,'RI'],[206,'bytes 2-3/'+size,2,'FF'],
        [206,'bytes '+(size-8)+'-'+(size-1)+'/'+size,8,''],[206,'bytes 4-'+(size-1)+'/'+size,size-4,'']]);
      console.log('Offline WAV byte ranges passed');
      if (offline.webAudio) {
        await page.waitForFunction(()=>window.played.some(c=>c.loop) && window.played.some(c=>!c.loop));
        console.log('Offline audio playback passed');
      } else console.log('Offline audio cache passed. Native playback requires a network URL in this browser.');
      await page.locator('.background').evaluate(img=>img.decode());
      if (isChrome) await context.setOffline(false);
      console.log('Offline reload and travel passed');
    }
    assert.deepEqual(failures,[]);
    console.log('Passed', isChrome?'Chrome':'WebKit',url,'all nine rooms, crew, equations, save, controls, layout.');
    if (process.argv.includes('--playback')) {
      await context.setOffline(false);
      await page.setViewportSize({width:390,height:750});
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
    await context.close();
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
