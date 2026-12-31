const fs = require('node:fs');
const path = require('node:path');
const {read,local} = require('./files.cjs');
const {additionalLines} = require('./lines.cjs');
const {spoken} = require('./pronunciation.cjs');

const tenth = n => Math.round(n*10)/10;
const gap = 1.3;
const references = {Nia:'sea-nia-tree.mp3',Pip:'light-pip.wav',Rae:'light-rae-radio.mp3',
  Lumen:'sea-lumen-flash.mp3',Guide:'sea-solved-pier.mp3'};
const delivery = {
  Pip:'Talk to a friend beside you. Sound curious and encouraging. Make the discovery together and give questions a little lift.',
  Nia:'Speak to one friend. Let the surprise or relief in each moment come through gently.',
  Rae:'Speak with calm confidence. Let the listener in on what you just noticed.',
  Lumen:'Give each observation a light, bright sense of discovery.',
  Guide:'Give one clear instruction at a time. Group numbers and operations naturally and give the answer room to land.'
};
const get = (object,key) => Object.hasOwn(object || {},key) ? object[key] : undefined;

// This file stays in the ignored local work area. Pass through only the
// selected voice ID and an existing, local reference for each used role.
function localCast(root,speakers,directions) {
  const file = 'tests/bin/media/meridian-cast.json';
  const saved = JSON.parse(read(local(root,file)) || '{}');
  return Object.fromEntries(speakers.map(speaker=>{
    const id = get(saved.voices,speaker);
    if (id !== undefined && (typeof id !== 'string' || !/^voice_[\w-]+$/.test(id)))
      throw Error('Check the Sound voice ID for '+speaker+' in '+file);
    const name = get(saved.reference,speaker) ?? get(references,speaker);
    const reference = typeof name === 'string' && /^[\w-]+\.(mp3|wav)$/i.test(name) &&
      fs.statSync(local(root,'shared/voices/'+name),{throwIfNoEntry:false})?.isFile() ? 'shared/voices/'+name : null;
    const direction = get(directions,speaker) ?? get(delivery,speaker) ?? 'Speak warmly to one young explorer.';
    if (typeof direction !== 'string' || !direction.trim()) throw Error('Invalid delivery for '+speaker);
    const description = direction+' Natural conversational pace, even level, dry close microphone, voice alone. Finish each line fully. Leave the timed gaps quiet.';
    return [speaker,{voice_id:id || null,reference,description}];
  }));
}

function estimate(words) {
  const count = words.replace(/\[[^\]]*\]/g,'').trim().split(/[\s-]+/).length;
  return tenth(Math.max(1.5,count/2.85+.45+(words.match(/[.!?]/g) || []).length*.18));
}

function batchesFor(lines,cast,tag) {
  const batches = [];
  for (const [speaker,{voice_id,description}] of Object.entries(cast)) {
    let group = [], duration = 0;
    function finish() {
      if (group.length) {
        let end = 0;
        const transcript = group.map((l,i)=>{
          l.start = i ? tenth(end+gap) : .5;
          end = l.end = tenth(l.start+l.seconds);
          return {text:l.spoken,start:l.start,end};
        });
        const sound = {caption:{description,language:'English'},
          transcript,seconds:tenth(end+.5),...(voice_id && {voice_id})};
        const ids = group.map(l=>l.id);
        const input = 'batch-'+tag([ids,sound]);
        for (const line of group) line.batch = input;
        batches.push({speaker,input,ids,sound});
      }
      group = [];
      duration = 0;
    }
    // Reserve the same slots after a partial install. A completed batch
    // should never shift the filenames of subsequent, outstanding batches.
    for (const line of lines.filter(l=>l.speaker === speaker && l.seconds <= 28)) {
      if (duration+gap+line.seconds+1 > 60) finish();
      duration += (duration ? gap : 0)+line.seconds;
      if (line.status === 'To record') group.push(line);
    }
    finish();
  }
  return batches;
}

function narration(root, report, story, tag,opts={}) {
  const {slug} = report;
  const script = story.media || {};
  const byText = new Map(), voiceNotes = [];
  const recordings = require(path.join(root,'shared','recordings.js')).recordings;
  const extras = additionalLines(root,report,story,voiceNotes);
  for (const {text,speaker,at} of [...report.lines,...extras,...(script.lines || [])]) {
    if (![text,speaker,at].every(v=>typeof v === 'string' && v.trim())) throw Error('Each media line needs at, speaker and text.');
    const actor = get(script.cast,text) ?? speaker;
    if (typeof actor !== 'string' || !actor.trim()) throw Error('Missing cast for ' + at);
    const existing = byText.get(text);
    if (existing) {
      if (!existing.at.includes(at)) existing.at.push(at);
      if (!existing.speakers.includes(actor)) existing.speakers.push(actor);
      continue;
    }
    const equation = / · (rule|equation|answer)$/.test(at);
    const words = get(script.say,text) ?? spoken(text,{equation,circles:equation && slug==='sun-kite'});
    if (typeof words !== 'string' || !words.trim()) throw Error('Invalid pronunciation for ' + at);
    const clip = recordings.get(text);
    const status = clip ? (fs.statSync(local(root,'shared/voices/'+clip),{throwIfNoEntry:false})?.size ? 'Recorded' : 'Missing file') : 'To record';
    byText.set(text,{at:[at],speaker:actor,speakers:[actor],text,spoken:words,status,seconds:estimate(words)});
  }
  const lines = [...byText.values()];
  const cast = localCast(root,[...new Set(lines.map(l=>l.speaker))],script.delivery);
  for (const line of lines) {
    const {speaker,text} = line;
    const role = speaker.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,28);
    const {voice_id,description} = cast[speaker];
    line.id = role+'-'+tag([slug,speaker,text,line.spoken,voice_id,description]);
    line.target = 'shared/voices/'+(recordings.get(text) || slug+'-'+line.id+(opts.mp3 ? '.mp3' : '.wav'));
    if (line.speakers.length > 1) line.status = 'Voice conflict';
    else if (line.status === 'To record' && line.seconds > 28) line.status = 'Long line';
  }
  const batches = batchesFor(lines,cast,tag);
  const missing = Object.keys(cast).filter(s=>!cast[s].voice_id && batches.some(b=>b.speaker===s));
  if (missing.length) voiceNotes.push('Choose Sound voices for '+missing.join(', ')+' in tests/bin/media/meridian-cast.json or provide separate WAV takes.');
  return {lines,batches,cast,voiceNotes};
}

module.exports = {narration,spoken,...require('./voice-audio.cjs')};
