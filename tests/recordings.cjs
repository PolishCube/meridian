// Check real media playback and offline decoding without relying on OS voices.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const server = require('../tools/serve.cjs')();

async function check(browser, base) {
  const context = await browser.newContext({reducedMotion:'reduce'});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    window.clips = [];
    HTMLMediaElement.prototype.play = function() {
      if (this.src.includes('/voices/')) {
        window.player = this;
        this.addEventListener('playing', () => {
          window.clips.push(this.src.split('/').pop());
        }, {once:true});
      }
      return play.call(this);
    };
  });
  await page.goto(base+'last-light/');
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller, null, {timeout:90000});
  await context.setOffline(true);
  const {count, prompts, games} = await page.evaluate(async () => {
    const {recordings} = await import('../shared/recordings.js');
    const {default:light} = await import('../last-light/story.js');
    const {default:colony} = await import('../forgotten-colony/story.js');
    const {rooms,encounters,ending} = await import('../glass-sea/story.js');
    const {lastWave,radioLine} = await import('../glass-sea/calf.js');
    const {answer,equation} = await import('../glass-sea/bench.js');
    const tasks = [...light.rooms,...colony.rooms,...rooms]
      .map(r=>r.puzzle?.question || r.task).filter(Boolean);
    const sky = await import('../sky-post/story.js');
    const bloom = await import('../night-bloom/story.js');
    const kite = await import('../sun-kite/story.js');
    const {lesson} = await import('../sun-kite/circles.js');
    const {notation, solution, ruleText} = await import('../sky-post/maths.js');
    const {problem} = await import('../night-bloom/maths.js');
    const {draft} = await import('../night-bloom/mission.js');
    const spoken = text => text.replace(/(\d+)\/(\d+)/g,'$1 out of $2');
    const lines = [light.finale, colony.finale, light.reviewIntro];
    const games = [];
    for (const [slug,story] of [['sky-post',sky],['night-bloom',bloom],['sun-kite',kite]]) {
      const intro = (story.opening || story.shots).map(shot=>shot[2]);
      lines.push(...intro,story.ending);
      const first = story.rooms[0];
      const question = first.task || spoken(problem(first.id,draft()).question);
      games.push({slug,intro:intro.map(t=>recordings.get(t)),arrival:recordings.get(first.line),
        question:recordings.get(question)});
      for (const r of story.rooms) {
        lines.push(r.line,r.ready,r.result,r.clue[1],r.gear?.detail,r.scan);
        if (story === bloom) {
          lines.push(r.moth[2]+' ',r.moth[2]+' What should we call her?');
          for (const practice of [false,true]) {
            const p = problem(r.id,draft(),practice);
            if (!practice) tasks.push(spoken(p.question));
            lines.push(spoken(p.question),...p.hints.map(spoken),spoken(p.proof));
          }
        } else if (story === sky) {
          tasks.push(r.task);
          lines.push(ruleText(r),notation(solution(r)),...r.steps.flat());
        } else {
          const first = lesson(r,0), last = lesson(r,1);
          tasks.push(...new Set([first.task,last.task]));
          lines.push(...first.steps.flat(),...last.steps.flat(),
            'Correct. '+(last.exact?last.exact+' ≈ ':'')+last.value+' '+last.unit+'.');
        }
      }
    }
    for (const name of bloom.names) lines.push(bloom.ending.replace('Our moth',name));
    lines.push(...sky.replies.map(reply=>reply[1]),...tasks);
    if (tasks.length !== 49) throw Error('Unexpected number of main puzzle prompts');
    for (const room of [...light.rooms,...colony.rooms]) {
      if (room.entrySpeaker) lines.push(room.entryDialogue);
      for (const spot of room.hotspots.filter(s=>s.kind==='character'))
        lines.push(spot.description,spot.activationText,spot.afterText);
      if (!room.puzzle) continue;
      const p = room.puzzle;
      lines.push('Correct. '+p.solution+'.');
      if (p.reactionSpeaker) lines.push(p.companionReaction);
      for (const frame of p.workbench || []) if (frame.review)
        lines.push(frame.review.dialogue,frame.review.explanation);
    }
    for (const room of rooms) {
      if (room.rows) {
        const [x,y] = answer(room);
        lines.push('Row A. '+equation(room,0)+'. Row B. '+equation(room,1)+'.',
          'Both rows match. x = '+x+', and y = '+y+'.');
      }
      for (const whale of [{},{hello:'ss',ribbon:0,reef:0},{hello:'ll',ribbon:1}])
        lines.push(radioLine(room,false,whale),radioLine(room,true,whale));
    }
    for (const scene of Object.values(encounters))
      lines.push(scene.prompt,...scene.choices.map(choice=>choice[1]));
    for (const hello of [undefined,'ss','sl','ls','ll']) lines.push(lastWave({hello}));
    for (const ribbon of [undefined,0,1]) lines.push(ending({ribbon}));
    for (const text of lines) if (text && !recordings.has(text)) throw Error('No recording for '+text);
    const decoder = new OfflineAudioContext(1,1,24000);
    for (const id of recordings.values()) {
      const response = await fetch('../shared/voices/'+id);
      const clip = await decoder.decodeAudioData(await response.arrayBuffer());
      if (clip.duration < 1 || clip.duration > 30 || !clip.getChannelData(0).some(x=>Math.abs(x)>0.1))
        throw Error('Check duration and volume of '+id);
    }
    const partial = await fetch('../shared/voices/sea-nia-tree.mp3',{headers:{Range:'bytes=0-1'}});
    if (partial.status !== 206 || (await partial.arrayBuffer()).byteLength !== 2) throw Error('Offline MP3 seek');
    return {count:recordings.size,prompts:tasks.length,games};
  });
  console.log(count, 'voice clips decoded offline, including all', prompts, 'main puzzle prompts');
  const action = name => page.click('[data-do="'+name+'"]:visible');
  const playing = file => page.waitForFunction(name => window.clips.at(-1)?.split('.')[0] === name
    && !window.player.paused && window.player.currentTime>0, file);
  await page.reload();
  if (await page.innerText('#opening .listen') === 'Stop') await page.click('#opening .listen');
  await page.click('#opening .listen');
  await playing('light-flight');
  await action('advance');
  await playing('light-stuck');
  await action('sound');
  assert(await page.evaluate(()=>window.player.paused));
  await action('sound');
  await playing('light-stuck');
  await action('advance');
  await playing('light-rae-radio');
  await action('skip');
  await playing('light-pip');
  await playing('light-tool');
  await page.click('main .listen');
  assert(await page.evaluate(()=>window.player.paused));
  await page.goto(base+'forgotten-colony/');
  await playing('colony-flight');
  await action('advance');
  await playing('colony-tess-radio');
  await action('advance');
  await playing('colony-nia-seed');
  await action('skip');
  await playing('colony-pip');
  await page.goto(base+'glass-sea/');
  await playing('sea-nia-tree');
  await action('advance');
  await playing('sea-tess-call');
  await action('advance');
  await playing('sea-nia-calf');
  await action('advance');
  await playing('sea-rows');
  for (const {slug,intro,arrival,question} of games) {
    const hear = file => playing(file.split('.')[0]);
    await page.goto(base+slug+'/');
    await hear(intro[0]);
    await action('sound');
    assert(await page.evaluate(()=>window.player.paused));
    await action('sound');
    await hear(intro[0]);
    for (const clip of intro.slice(1)) {
      await action('advance');
      await hear(clip);
    }
    await action('skip');
    await hear(arrival);
    for (let i=0;i<4;i++) await action('next');
    await hear(question);
    await page.click('main .listen');
    assert(await page.evaluate(()=>window.player.paused));
    await page.click('main .listen');
    await hear(question);
  }
  assert.deepEqual(errors,[]);
  console.log('All six stories played offline. Replay, interrupt, mute and queued clips passed.');
}

(async () => {
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const browser = await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required']});
  try { await check(browser,'http://127.0.0.1:'+server.address().port+'/meridian/'); }
  finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
