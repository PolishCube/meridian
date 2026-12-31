// Run with Node 24. The published text index is independent of the planner.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {inspect} = require('../tools/story/inspect.cjs');
const {plan} = require('../tools/story/media.cjs');
const {spoken} = require('../tools/story/pronunciation.cjs');
const {batchCuts,clipWave,decodeWave} = require('../tools/story/voice-audio.cjs');
const {recordings} = require('../shared/recordings.js');
const root = path.resolve(__dirname,'..');

const seen = new Set();
for (const [slug,count] of [['sky-post',113],['night-bloom',138],['sun-kite',143]]) {
  const {lines,batches} = plan(root,inspect(root,slug));
  assert.equal(lines.length,count);
  assert.equal(batches.length,0);
  const folder = path.join(root,slug);
  const scripts = fs.readdirSync(folder).filter(f=>f.endsWith('.js'))
    .map(f=>fs.readFileSync(path.join(folder,f),'utf8')).join('\n');
  for (const {text,speaker,status,spoken,at} of lines) {
    assert.equal(status,'Recorded',text);
    assert(recordings.get(text).includes('-'+speaker.toLowerCase()+'-'),text);
    assert.doesNotMatch(spoken,/[0-9π÷×≥≤≈%²]/,text);
    if (at.includes('game controls')) assert(scripts.includes(text),'Check controller dialogue in '+slug+' for '+text);
    seen.add(text);
  }
}
const published = [...recordings].filter(([,file])=>/^(sky-post|night-bloom|sun-kite)-/.test(file));
assert.equal(seen.size,392);
assert.deepEqual(seen,new Set(published.map(([text])=>text)));
assert([...seen].some(text=>text.endsWith(' ')),'Keep the exact moth invitation key');

for (const [text,reading] of [
  ['3.14 × 2.05','three point one four times two point zero five'],
  ['400π cm²','four hundred pi square centimetres'],
  ['1 m³ → 1000 L','one cubic metre so one thousand litres'],
  ['2 ≤ x < 7','two is less than or equal to X, which is less than seven'],
  ['Choose ≥ to shade it.','Choose “greater than or equal to” to shade it.'],
  ['A 60 cm spoke','A sixty centimetre spoke'],
  ['Is 2x ≥ 8?','Is two times X greater than or equal to eight?'],
  ['Is 7 × 3 = 21?','Is seven times three equal to twenty-one?'],
  ['3/8 = 37.5%','three over eight equals thirty-seven point five percent'],
  ['A well-lit room','A well-lit room']
]) assert.equal(spoken(text),reading);
assert.equal(spoken('A = π × r²',{circles:true,equation:true}),'Area equals pi times radius squared.');

// The first speaker runs through the nominal join at 2 s. Leave both
// neighbouring clips intact, even with very different input levels.
const rate = 24000;
const wave = {rate,mono:new Float32Array(4*rate)};
function tone(start,end,level) {
  for (let i=Math.round(start*rate); i<Math.round(end*rate); i++) wave.mono[i] = level*Math.sin(i/11);
}
tone(.2,2.24,.055);
tone(2.48,3.7,.38);
const rows = [{start:.2,end:1.35,seconds:1.15},{start:2.65,end:3.7,seconds:1.05}];
const cuts = batchCuts(wave,rows);
assert.equal(cuts[0].end,cuts[1].start);
assert(cuts[0].end>2.24*rate && cuts[0].end<2.48*rate);
const clips = rows.map((r,i)=>clipWave(wave,r,cuts[i]));
assert(clips[0].info.to>=2.24 && clips[1].info.from<=2.48);
for (const clip of clips) {
  assert(clip.info.warnings.includes('Narrow or shifted gap'));
  const samples = decodeWave(clip.bytes).mono;
  assert(samples.some(v=>v>.13) && samples.every(v=>Math.abs(v)<.14));
}
tone(2.2,2.55,.3);
for (const cut of batchCuts(wave,rows)) assert.throws(()=>clipWave(wave,rows[0],cut),/safe batch cut/);
wave.mono.fill(1);
assert.throws(()=>clipWave(wave,rows[0]),/Clipping/);
wave.mono.fill(0);
tone(.3,.8,.15);
tone(2.2,2.9,.15);
assert(clipWave(wave,rows[0]).info.warnings.includes('Long pause'));
console.log('Passed 392 exact keys and roles, maths readings, shared cuts, level matching and audio review flags.');
