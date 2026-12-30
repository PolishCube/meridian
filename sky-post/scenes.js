import { $, art, icon, showRoom } from '../shared/stage.js';
import { reader } from '../shared/reader.js';
import { solution, notation } from './maths.js';
import { rooms } from './story.js';

const titles = {Pip:'Maintenance drone',Nia:'Aster School',Rae:'Pilot',Lumen:'Scout'};

export const button=(action,label,cls='wide',id='')=>
  `<button type="button" data-do="${action}" data-id="${id}" class="${cls}">${label}</button>`;

export function picture(g,r) {
  return r.after && g.done(r) ? {...r,id:r.after} : r;
}

export function places(g,state) {
  const r=g.here;
  if (g.complete && r.id==='helm') return [
    ['letter','Letter',[406,322,196,139],state.reply!==null,'book'],
    ['lumen','Lumen',[685,93,134,124],false,'talk']
  ];
  const list=[
    ['station',r.device,r.station,g.done(r),'settings'],
    ['clue',r.clue[0],r.clueAt,state.seen.includes(r.id),'search'],
    ['lumen','Lumen',[r.scout??692,78,135,120],false,'talk']
  ];
  if (r.gear) list.push(['case','Case',r.gear.at,state.found.includes(r.gear.id),'kit']);
  return list;
}

export function display(g,state,selected,held,notice) {
  const r=g.here, done=g.done(r), n=g.next(selected,held);
  const spot=g.complete && r.id==='helm' ? 'letter' : n.spot;
  const markers=places(g,state).map(([id,label,[x,y,w,h],checked,type])=>{
    const style=`left:${x/8}%;top:${y/4.4}%;width:${w/8}%;height:${h/4.4}%`;
    return `<button data-do="spot" data-id="${id}" aria-label="${label}" class="mark ${id===spot?'gold':''} ${id===selected?'active':''} ${checked?'done':''}" style="${style}">
      <span>${icon(checked?'check':type)}<small>${label}</small></span></button>`;
  });
  showRoom(picture(g,r),done?'done':'start',markers.join(''));

  let speaker=r.speaker, line=done?r.result:(!g.needed && r.ready) || r.line;
  let kind=done?'Complete':'Goal', title=r.goal, detail=n.guide;
  if (done) title=g.complete && r.id==='helm' ? 'Seven years of post' : r.title+' ready';
  if (notice) { speaker='Pip'; line=notice; }
  if (selected==='lumen') {
    speaker='Lumen';
    line=done ? 'A green flash. Lumen has saved this part of the flight in your notebook.' :
      'A gold flash. Lumen lights up the next thing to try.';
    kind='Scout report'; title=r.title;
  }
  if (selected==='clue') { kind='Discovery'; [title,detail]=r.clue; }
  if (selected==='case') {
    kind=state.found.includes(r.gear.id)?'Collected':'In the case';
    title=r.gear.name;
    detail=r.gear.detail;
  }
  if (held) { kind='In hand'; title=held.name; detail=held.detail; }
  const solved=done && !selected && !held;
  const answer=solved?notation(solution(r)):'';
  $('#radio').innerHTML=art(speaker.toLowerCase())+`<div><b>${speaker}</b><small>${titles[speaker]}</small><p>${line}</p></div>`;
  $('#panel').innerHTML=`<div class="leadHead"><div><small>${kind}</small><h2>${title}</h2></div>
    ${selected||held?'<button data-do="away" aria-label="Back to site">'+icon('close')+'</button>':''}</div>
    ${solved?'<div class="solved">'+icon('check')+' Your line <strong>'+answer+'</strong></div>':''}
    <p>${detail}</p>
    ${button('next',n.label+icon('arrow'),'wide primary')}
    ${selected||held?button('away',held?'Put away':'Back to site','wide secondary'):''}
    ${solved?button('again','Practise this puzzle','wide secondary'):''}
    ${!done&&!selected&&!held?`<div class="clues"><small>Discoveries · ${state.seen.includes(r.id)?1:0}/1</small>
      ${button('spot',icon(state.seen.includes(r.id)?'check':'search')+r.clue[0],'','clue')}</div>`:''}`;
  if (held || selected==='clue' || selected==='case') reader.room(detail);
  else reader.room(answer, {text:line,speaker}, detail);
}

export function header(g,state,working,practice) {
  const r=g.here;
  document.body.classList.toggle('still',!state.motion);
  $('#progress').innerHTML=`<div>Systems <b>${state.done.length} / ${rooms.length}</b></div>
    <div class="segments">${rooms.map(s=>`<span class="${g.done(s)?'online':s===r?'current':''}"></span>`).join('')}</div>`;
  $('#deck').textContent=practice?'PRACTICE':'SITE 0'+(rooms.indexOf(r)+1);
  $('#room').textContent=r.title;
  $('#count').textContent=g.inventory.length;
  $('#adventure').classList.toggle('working',working);
  $('#radio').hidden=working;
  $('#scene').classList.toggle('minimal',!state.labels);
  $('[data-do=objects]').innerHTML=working?icon('back')+' Site':icon('search')+' Look';
}
