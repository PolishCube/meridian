const {spawnSync} = require('node:child_process');
const tenth = n => Math.round(n*10)/10;
const seconds = (sample,rate) => Math.round(1000*sample/rate)/1000;

// Accept common Sound exports, including stereo and extra RIFF metadata chunks.
function decodeWave(data) {
  if (data.toString('ascii',0,4) !== 'RIFF' || data.toString('ascii',8,12) !== 'WAVE')
    throw Error('Expected a PCM or float WAV.');
  let format, samples;
  for (let i = 12; i+8 <= data.length;) {
    const name = data.toString('ascii',i,i+4), size = data.readUInt32LE(i+4);
    if (i + 8 + size > data.length) throw Error('Truncated WAV chunk.');
    const chunk = data.subarray(i+8,i+8+size);
    if (name === 'fmt ') format = chunk;
    if (name === 'data') samples = chunk;
    i += 8 + size + (size % 2);
  }
  if (!format || format.length < 16 || !samples?.length) throw Error('Incomplete WAV.');
  const code = format.readUInt16LE(0), channels = format.readUInt16LE(2), rate = format.readUInt32LE(4);
  const width = format.readUInt16LE(14)/8, stride = width * channels;
  if (!(code === 1 && [2,3,4].includes(width) || code === 3 && width === 4) ||
      ![1,2].includes(channels) || rate < 8000 || rate > 96000 || samples.length % stride ||
      format.readUInt16LE(12) !== stride || samples.length > rate * stride * 180)
    throw Error('Use mono or stereo WAV, 16/24/32-bit PCM or 32-bit float, up to 180 seconds.');
  const mono = new Float32Array(samples.length/stride);
  const read = i => code === 3 ? samples.readFloatLE(i) : samples.readIntLE(i,width) / 2**(8*width-1);
  for (let i = 0; i < mono.length; i++) {
    const p = i*stride;
    mono[i] = channels === 1 ? read(p) : (read(p) + read(p+width)) / 2;
    if (!Number.isFinite(mono[i])) throw Error('Invalid WAV samples.');
  }
  return {rate,mono};
}

function encodeWave(samples,rate,gain) {
  const data = Buffer.alloc(44 + samples.length*2);
  data.write('RIFF'); data.writeUInt32LE(data.length-8,4); data.write('WAVEfmt ',8);
  data.writeUInt32LE(16,16); data.writeUInt16LE(1,20); data.writeUInt16LE(1,22);
  data.writeUInt32LE(rate,24); data.writeUInt32LE(rate*2,28);
  data.writeUInt16LE(2,32); data.writeUInt16LE(16,34);
  data.write('data',36); data.writeUInt32LE(data.length-44,40);
  for (let i=0; i<samples.length; i++) data.writeInt16LE(Math.round(samples[i]*gain*32767),44+i*2);
  return data;
}

// Ten-millisecond RMS windows keep isolated peaks from setting the noise floor.
function levels(mono,rate) {
  const step = Math.round(rate/100);
  const rms = new Float32Array(Math.ceil(mono.length/step));
  for (let i=0; i<rms.length; i++) {
    let sum = 0;
    const end = Math.min(mono.length,(i+1)*step);
    for (let j=i*step; j<end; j++) sum += mono[j]*mono[j];
    rms[i] = Math.sqrt(sum/(end-i*step));
  }
  return {rms,step,loud:rms.slice().sort()[Math.floor(.9*rms.length)]};
}

// One cut per pair of neighbours. Look for 140 ms of quiet near the
// intended midpoint, leaving at least 70 ms of room on both sides.
function batchCuts({mono,rate},rows) {
  const {rms,step,loud} = levels(mono,rate);
  const threshold = Math.min(.009,Math.max(.0012,loud*.04));
  const cuts = [{sample:0}];
  for (let i=1; i<rows.length; i++) {
    const centre = Math.round((rows[i-1].end+rows[i].start)*rate/(2*step));
    const limit = Math.min(centre+65,rms.length);
    let best;
    for (let k=Math.max(0,centre-65); k<limit;) {
      if (rms[k]>=threshold) { k++; continue; }
      const first = k;
      while (k<limit && rms[k]<threshold) k++;
      if (k-first<14) continue;
      const point = Math.max(first+7,Math.min(k-7,centre));
      const drift = Math.abs(point-centre);
      const score = drift - .6*Math.min(k-first,42);
      if (drift<=55 && (!best || score<best.score))
        best = {score,sample:point*step,check:drift>20 || k-first<25};
    }
    cuts.push(best);
  }
  cuts.push({sample:mono.length});
  return rows.map((row,i)=>{
    const left = cuts[i], right = cuts[i+1];
    if (!left || !right) return {error:'No safe batch cut. Supply an individual WAV for this line.'};
    if (mono.length < Math.round(row.end*rate)) return {error:'Batch ends before the scripted line.'};
    return {start:left.sample,end:right.sample,check:left.check || right.check};
  });
}

function clipWave({rate,mono},line,cut) {
  // Older callers pass true for a timed take with one-second gaps.
  if (cut===true) {
    const rows = [{end:line.start-1},line,{start:line.end+1}];
    const first = line.start<=.5, last = mono.length<=Math.round(rate*(line.end+.5));
    cut = batchCuts({rate,mono},rows.slice(first ? 1 : 0,last ? 2 : 3))[first ? 0 : 1];
  }
  if (cut?.error) throw Error(cut.error);
  const start = cut?.start ?? 0, end = cut?.end ?? mono.length;
  const slice = mono.subarray(start,end);
  let peak = 0, clipped = 0;
  for (const sample of slice) {
    peak = Math.max(peak,Math.abs(sample));
    if (Math.abs(sample)>=.999) clipped++;
  }
  if (peak < .01) throw Error('Silent or too quiet to use.');
  if (clipped > slice.length*.002) throw Error('Clipping detected. Review the original take.');

  // Match the level of active speech across takes. Never boost a peak past
  // -1.5 dBFS, even on a very quiet take with a sharp consonant.
  const {rms,step,loud} = levels(slice,rate);
  const active = rms.filter(n=>n>Math.max(.001,loud*.075));
  if (active.length<12) throw Error('Too short for speech.');
  const level = Math.sqrt(active.reduce((sum,n)=>sum+n*n,0)/active.length);
  const gain = Math.min(12,.84/peak,.096/level);
  const first = rms.findIndex(n=>n*gain>.005);
  const last = rms.findLastIndex(n=>n*gain>.005);
  if (first<0 || last-first<11) throw Error('Too short for speech.');
  const left = Math.max(0,(first-12)*step);
  const right = Math.min(slice.length,(last+23)*step);
  const keep = slice.subarray(left,right);
  if (keep.length > rate*30) throw Error('Longer than 30 seconds. Split this line in the story.');
  const output = new Float32Array(Math.max(Math.round(rate*1.1),keep.length));
  output.set(keep);
  for (let i=0; i<step; i++) {
    output[i] *= i/step;
    output[keep.length-i-1] *= i/step;
  }
  const warnings = [];
  if (cut?.check) warnings.push('Narrow or shifted gap');
  if (rms.slice(0,3).some(n=>n*gain>.012) || rms.slice(-3).some(n=>n*gain>.012)) warnings.push('Speech near edge');
  const duration = keep.length/rate;
  if (duration<line.seconds*.61 || duration>line.seconds+1) warnings.push('Timing differs from script');
  let pause = 0;
  for (let i=first; i<=last; i++) {
    pause = rms[i]*gain<.005 ? pause+1 : 0;
    if (pause>=100) { warnings.push('Long pause'); break; }
  }
  if (level*gain<.05) warnings.push('Low speech level');
  return {bytes:encodeWave(output,rate,gain),info:{seconds:tenth(output.length/rate),rate,
    from:seconds(start+left,rate),to:seconds(start+right,rate),warnings,
    peakDb:tenth(20*Math.log10(peak)),gainDb:tenth(20*Math.log10(gain))}};
}

function encodeMp3(clip) {
  // Leave room for the MP3 encoder's delay and frame padding.
  if ((clip.bytes.length-44)/(2*clip.info.rate)>29.9) throw Error('Too long for a 30-second MP3. Split this line.');
  const result = spawnSync(process.env.MERIDIAN_FFMPEG || 'ffmpeg',[
    '-nostdin','-hide_banner','-loglevel','error','-f','wav','-i','pipe:0','-map_metadata','-1',
    '-ac','1','-ar','24000','-c:a','libmp3lame','-b:a','80k','-f','mp3','pipe:1'
  ],{input:clip.bytes,windowsHide:true,timeout:30000,maxBuffer:2e6});
  if (result.error?.code === 'ENOENT') throw Error('Set MERIDIAN_FFMPEG to the ffmpeg executable for --mp3.');
  if (result.status!==0 || !result.stdout?.length)
    throw Error('MP3 encoding failed. '+(result.error?.message || result.stderr.toString().trim()));
  return {bytes:result.stdout,info:{...clip.info,rate:24000,bitrate:80000}};
}

module.exports = {decodeWave,batchCuts,clipWave,encodeMp3};
