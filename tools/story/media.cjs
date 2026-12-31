const fs = require('node:fs');
const path = require('node:path');
const {digest,directory,local,read,write} = require('./files.cjs');
const {artwork,prepareImage} = require('./art.cjs');
const {narration} = require('./narration.cjs');
const {batchCuts,decodeWave,clipWave,encodeMp3} = require('./voice-audio.cjs');
const {savedReferences,search} = require('./references.cjs');

const tag = data => digest(JSON.stringify(data)).slice(0,12);
const hashFile = file => fs.existsSync(file) ? digest(fs.readFileSync(file)) : null;
const match = (job,type) => type === 'art' ? job.input : job.id;
const workDir = slug => 'tests/bin/media/' + slug;

function plan(root,report,opts={}) {
  const {slug,title} = report;
  const mod = require(path.join(directory(root,slug),'story.js'));
  const story = mod.default || mod;
  const art = artwork(root,report,story,tag);
  const {voiceNotes,...voice} = narration(root,report,story,tag,opts);
  const notes = [...report.notes,...voiceNotes];
  const dir = path.join(root,slug,'art');
  const extra = fs.existsSync(dir) ? fs.readdirSync(dir).filter(name => name.endsWith('.webp') &&
    !art.frames.some(f => f.target === slug + '/art/' + name)) : [];
  if (extra.length) notes.push('Other artwork appears as reference only. Declare it in media.art to include it in production.');
  for (const name of extra) {
    if (/^[a-z0-9-]+\.webp$/.test(name))
      art.frames.push({id:name.slice(0,-5),target:slug+'/art/'+name,status:'Reference'});
  }
  return {slug,title,...art,...voice,notes,voicesOnly:!!opts['voices-only'],format:opts.mp3 ? 'mp3' : 'wav'};
}

// A saved batch or a single WAV always takes priority over a new request.
// This inventory is local and cannot track requests still running in Sound.
function voiceProgress(root,base,work) {
  const names = new Set(fs.readdirSync(local(root,base+'/input'),{withFileTypes:true})
    .filter(f=>f.isFile() && /\.wav$/i.test(f.name)).map(f=>path.parse(f.name).name));
  for (const batch of work.batches) {
    const source = names.has(batch.input);
    const lines = work.lines.filter(l=>l.batch===batch.input);
    batch.missing = lines.filter(l=>!source && !names.has(l.id)).map(l=>l.id);
    batch.status = !batch.missing.length ? 'Source saved' :
      batch.missing.length < lines.length ? 'Partial' : batch.sound.voice_id ? 'Awaiting take' : 'Choose voice';
  }
  const pending = work.lines.filter(l=>l.status!=='Recorded');
  const flagged = work.lines.filter(l=>l.error || l.preview?.warnings?.length);
  return {total:work.lines.length,recorded:work.lines.length-pending.length,
    missingInputs:work.batches.reduce((n,b)=>n+b.missing.length,0),
    blocked:pending.filter(l=>l.status!=='To record').map(l=>l.id),
    reviewFirst:flagged.map(l=>l.id)};
}

function nextVoice(root,base,work) {
  const coverage = voiceProgress(root,base,work);
  const pending = work.batches.filter(b=>b.missing.length);
  const batch = pending.find(b=>b.sound.voice_id) || pending[0];
  if (!batch) return {coverage,sound:null,status:coverage.recorded===coverage.total ? 'Recorded' :
    coverage.blocked.length ? 'Check blocked lines' : 'Stage saved takes'};
  const {speaker,sound} = batch;
  const single = batch.status==='Partial' && work.lines.find(l=>l.id===batch.missing[0]);
  const input = path.join(root,base,'input',(single ? single.id : batch.input)+'.wav');
  const reference = work.cast[speaker].reference;
  if (!sound.voice_id) return {coverage,speaker,reference,input,status:'Choose voice',sound:null};
  // A partial batch needs just the outstanding lines. Keep already saved takes.
  return {coverage,speaker,reference,input,status:single ? 'Individual take' : 'Batch',
    sound:single ? {...sound,seconds:(10+Math.round(single.seconds*10))/10,
      transcript:[{text:single.spoken,start:.5,end:(5+Math.round(single.seconds*10))/10}]} : sound};
}

async function prepare(root,base,work) {
  const input = local(root,base + '/input');
  const names = fs.readdirSync(input,{withFileTypes:true}).filter(f=>f.isFile() &&
    (!work.voicesOnly || /\.wav$/i.test(f.name))).map(f=>f.name);
  const used = new Set(), jobs = [], issues = [];
  const waves = new Map();
  function find(stem,extensions) {
    if (!stem) return;
    const choices = names.filter(f => path.parse(f).name === stem && extensions.includes(path.extname(f).toLowerCase()));
    if (choices.length > 1) throw Error('Multiple source files named ' + stem);
    return choices[0];
  }
  for (const [kind,list] of [['art',work.frames],['voice',work.lines]]) {
    if (kind === 'art' && work.voicesOnly) continue;
    for (const item of list) {
      if (item.status === 'Reference' || (kind === 'voice' && item.status !== 'To record')) continue;
      const id = match(item,kind);
      try {
        const extensions = kind === 'art' ? ['.png','.jpg','.jpeg','.webp'] : ['.wav'];
        const single = find(id,extensions);
        const source = single || find(item.sheet || item.batch,extensions);
        if (!source) continue;
        used.add(source);
        let result,sourceHash;
        if (kind === 'art') {
          const data = fs.readFileSync(local(input,source));
          sourceHash = digest(data);
          result = await prepareImage(data,item,!single);
        } else {
          if (!waves.has(source)) {
            const data = fs.readFileSync(local(input,source));
            const wave = decodeWave(data);
            const rows = single ? [item] : work.lines.filter(l=>l.batch===item.batch);
            const cuts = single ? [] : batchCuts(wave,rows);
            waves.set(source,{wave,hash:digest(data),cuts:new Map(rows.map((l,i)=>[l.id,cuts[i]])),last:rows.at(-1)});
          }
          const take = waves.get(source);
          if (take.last===item) waves.delete(source);
          sourceHash = take.hash;
          result = clipWave(take.wave,item,take.cuts.get(id));
          if (work.format==='mp3') result = encodeMp3(result);
        }
        const target = item.target;
        const before = hashFile(local(root,target));
        const hash = digest(result.bytes);
        if (before && kind === 'voice') throw Error('A voice file already exists without a matching entry.');
        if (hash === before) continue;
        const entry = {kind,id,source,sourceHash,target,before,hash,bytes:result.bytes.length,
          replace:!!before && item.status !== 'Sample',...result.info};
        jobs.push({entry,item,bytes:result.bytes});
      } catch (e) { item.error = e.message; issues.push(id + ' — ' + e.message); }
    }
  }
  const ignored = names.filter(name => !used.has(name) && !/\.dat$/i.test(name));
  if (ignored.length) work.notes.push('Unused inputs. Check for older scripts, overridden batches or unknown names: ' + ignored.join(', '));
  return {jobs,issues};
}

function install(root,base,jobs,replaceArt) {
  // Recompute everything from trusted story data and raw inputs. The saved review
  // is only a comparison, never a source of write paths or recording keys.
  const entries = jobs.map(j=>j.entry);
  const staged = read(local(root,base + '/review.json'));
  if (!entries.length || staged !== JSON.stringify(entries,null,2))
    throw Error('The staged list is empty or has changed. Run --stage and review the current files first.');
  for (const entry of entries) {
    if (hashFile(local(root,base + '/preview/' + entry.target)) !== entry.hash)
      throw Error('Changed preview for ' + entry.target + '. Stage and review again.');
    if (entry.replace && !replaceArt)
      throw Error('Existing artwork at ' + entry.target + '. Use --replace-art with --apply to replace reviewed artwork.');
  }
  const voices = jobs.filter(job=>job.entry.kind === 'voice');
  const registry = 'shared/recordings.js';
  const index = local(root,registry);
  const recordings = require(index).recordings;
  let updated;
  if (voices.length) {
    const current = read(index);
    if (!/export const recordings = new Map\(\[/.test(current) || !/\]\);\s*$/.test(current))
      throw Error('Unexpected recordings.js format. No files installed.');
    const rows = voices.map(({item}) => {
      if (recordings.has(item.text)) throw Error('A recording already exists for ' + item.id);
      return '  ' + JSON.stringify([item.text,path.basename(item.target)]);
    });
    const prefix = current.replace(/\s*\]\);\s*$/,'');
    updated = prefix + (/[\[,]$/.test(prefix) ? '' : ',') + '\n' + rows.join(',\n') + '\n]);\n';
  }
  const backup = base + '/backups/' + tag(entries);
  for (const entry of entries) {
    if (entry.before) write(root,backup + '/' + entry.target,fs.readFileSync(local(root,entry.target)));
  }
  if (voices.length) write(root,backup + '/' + registry,fs.readFileSync(index));
  // Publish the exact-text index last, so an interrupted copy cannot reference
  // a missing take. Keep originals in the work directory for review or recovery.
  for (const {entry,bytes} of jobs) {
    if (hashFile(local(root,entry.target)) !== entry.before) throw Error('Target changed during staging: ' + entry.target);
    write(root,entry.target,bytes);
  }
  if (voices.length) {
    if (hashFile(index) !== hashFile(local(root,backup + '/' + registry)))
      throw Error('Recording index changed during installation. Check the backup and the copied clips.');
    write(root,registry,updated);
    for (const {item} of voices) recordings.set(item.text,path.basename(item.target));
  }
  return {installed:entries.map(e=>e.target),backup};
}

async function media(root,report,opts={}) {
  if ([opts.stage,opts.apply,opts['next-voice'],opts['check-voices']].filter(Boolean).length>1)
    throw Error('Choose one of --stage, --apply, --next-voice or --check-voices.');
  if (opts['replace-art'] && !opts.apply) throw Error('--replace-art only applies to --apply.');
  if (opts['voices-only'] && opts['replace-art']) throw Error('Remove --replace-art for a voices-only run.');
  const base = workDir(report.slug);
  fs.mkdirSync(local(root,base + '/input'),{recursive:true});
  if (opts['next-voice']) return nextVoice(root,base,plan(root,report,opts));
  const review = local(root,base + '/review.json');
  const saved = JSON.parse(read(review) || '[]');
  // A plain refresh (including refs) should still show staged MP3 previews.
  if (!opts.stage && !opts.apply && saved.some(e=>e.kind==='voice' && e.target.endsWith('.mp3')))
    opts = {...opts,mp3:true};
  let work = plan(root,report,opts), issues = [], changes = {}, entries = saved;
  if (opts.stage || opts.apply) {
    const prepared = await prepare(root,base,work);
    const {jobs} = prepared;
    issues = prepared.issues;
    if (opts.apply) {
      if (issues.length) throw Error(issues.join('\n'));
      changes = install(root,base,jobs,opts['replace-art']);
      work = plan(root,report,opts);
      entries = [];
      write(root,base + '/review.json','[]');
    } else {
      for (const job of jobs) write(root,base + '/preview/' + job.entry.target,job.bytes);
      entries = jobs.map(j=>j.entry);
      // Keep playable previews for good takes but invalidate the install on any error.
      write(root,base + '/review.json',JSON.stringify(issues.length ? [] : entries,null,2));
    }
  }
  for (const item of [...work.frames,...work.lines]) {
    const e = entries.find(entry => entry.target === item.target && entry.id === (item.input || item.id));
    if (e && hashFile(local(root,base + '/preview/' + item.target)) === e.hash) item.preview = e;
  }
  const staged = entries.filter(e=>[...work.frames,...work.lines].some(item=>item.preview === e));
  if (entries.length !== staged.length) work.notes.push('Some previews are out of date. Stage again.');
  const references = savedReferences(root,base,work.notes);
  const coverage = voiceProgress(root,base,work);
  if (opts['check-voices'] && coverage.recorded !== coverage.total)
    issues.push((coverage.total-coverage.recorded)+' lines still need recordings. Check the Voice lines tab.');
  const result = {...work,coverage,references,...changes,issues,staged:staged.length,folder:path.join(root,base)};
  const json = JSON.stringify(result,null,2);
  const page = fs.readFileSync(path.join(__dirname,'media.html'),'utf8')
    .replace('/* MEDIA_DATA */',()=>json.replaceAll('<','\\u003c'));
  write(root,base + '/plan.json',json + '\n');
  write(root,base + '/index.html',page);
  return result;
}

async function refs(root,report,opts) {
  if (opts.frame !== undefined && !plan(root,report).frames.some(f=>f.id === opts.frame))
    throw Error('Unknown frame '+opts.frame+'. Use a frame ID from the media plan.');
  if (opts.query === undefined && (opts.local || opts.refresh || opts.limit !== undefined))
    throw Error('Use --query with --local, --limit or --refresh.');
  const found = opts.query === undefined ? null : await search(root,workDir(report.slug),opts);
  const work = await media(root,report);
  const saved = work.references.filter(r=>!opts.frame || !r.frame || r.frame === opts.frame);
  return {slug:report.slug,folder:work.folder,...(found || {references:saved,notes:work.notes})};
}

module.exports = {media,plan,refs};
