import { $, art, still, thumbnail, icon } from '../shared/stage.js';
import { reader } from '../shared/reader.js';
import { ending, replies, rooms } from './story.js';
import { room } from './mission.js';
import { button, picture } from './scenes.js';
import { solution, notation, ruleText } from './maths.js';
import { graph } from './bench.js';

export function modal(title,html,...lines) {
  $('#sheetTitle').textContent=title;
  $('#content').innerHTML=html;
  if (!$('#sheet').open) $('#sheet').showModal();
  $('#content').scrollTop=0;
  reader.dialog(...lines);
}

export function map(g) {
  const cards=rooms.map(r=>{
    const status=g.done(r)?'Practise':g.open(r)?r.goal:'Needs '+r.needs.filter(id=>!g.done(room(id))).map(id=>room(id).title).join(' + ');
    return `<button data-do="travel" data-id="${r.id}" ${g.open(r)?'':'disabled'} class="${r===g.here?'here':''}">
      ${thumbnail(picture(g,r))}<div><small>${r===g.here?'You are here':g.done(r)?'Complete':g.open(r)?'Open':'Locked'}</small>
      <strong>${r.title}</strong><span>${status}</span></div></button>`;
  });
  modal('Flight map',`<div class="controls"><p>Visit the fans and winch in either order.</p>${button('restart','Reset progress','danger')}</div>
    <div class="map">${cards.join('')}</div>`);
}

export function kit(g) {
  modal('Your kit',g.inventory.length
    ? '<p>Choose a tool and tap the equipment that needs it.</p>'+g.inventory.map(t=>button('hold',
      art(t.id)+`<div><strong>${t.name}</strong><p>${t.detail}</p></div>`,'wide item',t.id)).join('')
    : '<div class="tip">'+art('case')+'<p>Look in the orange cases. Tools stay in your kit until you use them.</p></div>');
}

export function notebook(g,state,guide) {
  const entries=[];
  for (const r of rooms) {
    if (state.seen.includes(r.id)) entries.push(`<article><small>${r.title} · ${r.clue[0]}</small><p>${r.clue[1]}</p></article>`);
    if (g.done(r)) entries.push(`<article><small>${r.title}</small><p>${r.result}</p>
      <div class="formula">${ruleText(r)}${r.rule.a===1&&!r.rule.b?'':' → '+notation(solution(r))}</div>
      <p>${r.steps.at(-1)[1]}</p></article>`);
  }
  if (state.reply!==null) entries.push('<article><small>Nia’s reply</small><p>'+replies[state.reply][1]+'</p></article>');
  modal('Notebook',button('replay',icon('play')+' Replay opening')+
    '<article><small>Next step</small><p>'+guide+'</p></article>'+
    '<article><small>Reading the line</small><p>Shade left for &lt; or ≤ and right for &gt; or ≥. A solid dot includes the limit. An open dot leaves it out.</p></article>'+
    entries.reverse().join(''), guide);
}

export function steps(r,i) {
  const [math,text]=r.steps[i], last=i===r.steps.length-1;
  modal('Pip’s sketchbook',`<small>${r.title} · Step ${i+1} of ${r.steps.length}</small>
    <div class="formula">${math}</div>${last?graph(r,solution(r)):''}<p>${text}</p>
    <div class="controls page">${i?button('earlier','Back','',i-1):''}
      ${last?button('close','Try it','primary'):button('later','Next step'+icon('arrow'),'primary',i+1)}</div>`,
    math,{speaker:'Pip',text});
}

export function hint(text,working,more) {
  modal('Ask Pip',`<div class="tip">${art('pip')}<p>${text}</p></div>`+
    (working?button('steps','Show me the steps'):'')+
    (more?button('hint','Next hint','wide primary'):button('close','Back to work','wide primary')),{text,speaker:'Pip'});
}

export function soundControls(state,save) {
  reader.settings(state,save);
  const label=state.muted?'Unmute sound':'Mute sound', symbol=icon(state.muted?'mute':'volume');
  const control=$('#opening [data-do=sound]');
  control.innerHTML=symbol+'<span>'+label+'</span>';
  control.setAttribute('aria-label',label);
  if ($('#soundStatus')) {
    $('#content [data-do=sound]').innerHTML=symbol+label;
    $('[data-do=test-sound]').disabled=state.muted;
    $('#soundStatus').textContent='';
  }
}

export function settings(state,save) {
  modal('Game settings',button('replay',icon('play')+' Replay opening')+
    button('restart','Reset progress','wide danger')+
    `<div class="soundControls">${button('sound','','')}${button('test-sound',icon('play')+' Test sound','')}</div>
    <p id="soundStatus" role="status"></p>`+
    button('motion',state.motion?'Pause motion':'Turn on motion')+button('labels',state.labels?'Hide object names':'Show object names')+
    button('update','Refresh game files')+
    '<article><strong>Offline play</strong><p>Open Meridian online once and check How to play on the story menu. Install an English voice to hear new lines offline.</p></article>');
  soundControls(state,save);
}

export function resetPrompt() {
  modal('Reset progress?','<p>This will erase your progress in <strong>The Sky Post</strong> on this device. You can’t undo this. Your settings and other saves stay the same.</p>'+
    button('close','Keep my progress','wide primary')+button('reset','Reset and restart','wide danger'));
  $('#content [data-do=close]').focus({preventScroll:true});
}

export function finale(reply,justAnswered=false) {
  const response=replies[reply]?.[1];
  modal('A letter for Nia',`<div class="ending">${still('orchard')}<small>Nia · Aster School</small><p>${ending}</p>
    ${response?'<article><small>My reply</small><p>'+response+'</p></article>':
      '<strong>How should I reply?</strong><div class="responses">'+replies.map(([label],i)=>button('reply',label,'',i)).join('')+'</div>'}
    ${button('review','See how we landed','wide primary')}${button('close','Explore the flight route','wide secondary')}</div>`,
    {speaker:'Nia',text:justAnswered?'':ending},{speaker:'Nia',text:response});
  $('#sheetTitle').focus({preventScroll:true});
}

export function review() {
  const r=room('helm');
  const text='A setting of 2 gives a speed of 5. That’s allowed, so the first dot is solid. A setting of 7 gives 15, which is too fast, so the last dot is open. Every setting between them works, even 6.9.';
  modal('The landing range',`<small>Ruby · Flight log</small>
    <div class="formula">${ruleText(r)} &nbsp; → &nbsp; ${notation(solution(r))}</div>${graph(r,solution(r))}
    <p>${text}</p>${button('end','Back to the letter','wide primary')}`,ruleText(r),notation(solution(r)),{speaker:'Rae',text});
}
