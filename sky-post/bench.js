import { $, icon, still } from '../shared/stage.js';
import { reader, spokenText } from '../shared/reader.js';
import { number, signs, lower, closed, minimum, maximum, notation, ruleText, checkValue, inRange } from './maths.js';

// The two outside arrows extend the number line beyond the visible ticks.
const width=440, margin=30, spacing=(width-2*margin)/10;
export function graph(room, marks, probe) {
  const position=x=>margin+(x-minimum(room))*spacing;
  const left=marks.find(m=>lower(m.sign)), right=marks.find(m=>!lower(m.sign));
  const start=left ? position(left.value) : 6, end=right ? position(right.value) : width-6;
  const ticks=Array.from({length:11},(_,i)=>{
    const n=minimum(room)+i, x=position(n);
    return `<path d="M${x} 27v18"/><text x="${x}" y="72">${number(n)}</text>`;
  });
  return `<svg class="scale" viewBox="0 0 ${width} 84" role="img" aria-label="Number line, ${spokenText(notation(marks))}">
    <g stroke="#8594ac" stroke-width="2" fill="none">
      <path d="M6 36H434 M15 28L6 36L15 44 M425 28L434 36L425 44"/>${ticks.join('')}
    </g>
    <g stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M${start} 36H${end}" stroke-width="16" opacity=".13"/>
      <path stroke-width="5" d="M${start} 36H${end} ${left?'':'M16 26L6 36L16 46'} ${right?'':'M424 26L434 36L424 46'}"/>
      ${marks.map(m=>`<circle cx="${position(m.value)}" cy="36" r="10" stroke-width="4" fill="${closed(m.sign)?'currentColor':'#101a2a'}"/>`).join('')}
    </g>
    ${probe===undefined?'':`<path fill="var(--gold)" d="M${position(probe)} 19l-8 -13h16z"/>`}
  </svg>`;
}

function adjustment(i,pair) {
  const label=pair ? (i?'Upper':'Lower')+' limit' : 'Boundary';
  const choices=pair ? (i ? ['<','≤'] : ['>','≥']) : Object.keys(signs);
  return `<div class="adjust" data-mark="${i}">
    <div class="dial"><strong>${label}</strong>
      <button data-move="-1" aria-label="Decrease ${label.toLowerCase()}">−</button>
      <output></output>
      <button data-move="1" aria-label="Increase ${label.toLowerCase()}">+</button>
    </div>
    <div class="signs" role="group" aria-label="${label} rule">
      ${choices.map(sign=>`<button data-sign="${sign}"><b>${pair?'x ':''}${sign==='<'?'&lt;':sign}</b><span>${pair?(closed(sign)?'Include':'Leave out'):signs[sign].label}</span></button>`).join('')}
    </div></div>`;
}

export function mount(room,plan,save) {
  const {marks}=plan, pair=marks.length>1;
  const rule=room.rule.a===1 && !room.rule.b ? '' : ruleText(room);
  const instruction=pair ? 'Set both limits. Choose whether to include each one.' : 'Move the dot and choose a sign to shade all the values that work.';
  $('#scene').innerHTML=`<div class="instrument">
    <div class="window">${still(room.id)}</div>
    <div class="screen">
      <div class="readout"><div><small>Your line</small><strong id="reading" aria-live="polite"></strong></div>
        <button data-do="trial">${icon('search')} Test a value</button></div>
      <div id="plot"></div>
      <div class="key"><span>Open excludes</span><span>Solid includes</span></div>
    </div></div>`;
  $('#panel').innerHTML=`<p class="task">${room.task}</p>
    ${rule?'<div class="formula">'+rule+'</div>':''}
    <p class="instruction">${instruction}</p>
    <div class="${pair?'interval':'single'}">${marks.map((_,i)=>adjustment(i,pair)).join('')}</div>
    <p id="feedback" role="status"></p>
    <button class="wide primary" data-do="submit">${room.action} ${icon('arrow')}</button>
    <button class="wide secondary" data-do="steps">Show me the steps</button>`;
  const plot=$('#plot');
  const min=i=>i ? marks[0].value+1 : minimum(room);
  const max=i=>pair && i===0 ? marks[1].value-1 : maximum(room);
  function update() {
    plot.innerHTML=graph(room,marks);
    $('#reading').textContent=notation(marks);
    $('#feedback').textContent='';
    marks.forEach(({sign,value},i)=>{
      const row=$('[data-mark="'+i+'"]');
      row.querySelector('output').textContent=number(value);
      row.querySelector('[data-move="-1"]').disabled=value<=min(i);
      row.querySelector('[data-move="1"]').disabled=value>=max(i);
      row.querySelectorAll('[data-sign]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.sign===sign));
    });
  }
  function move(i,value) {
    const v=Math.max(min(i),Math.min(max(i),value));
    if (v===marks[i].value) return;
    marks[i].value=v;
    update();
    save();
  }
  for (const btn of document.querySelectorAll('.adjust button')) {
    const i=Number(btn.closest('.adjust').dataset.mark);
    btn.onclick=()=>{
      if (btn.dataset.move) return move(i,marks[i].value+Number(btn.dataset.move));
      marks[i].sign=btn.dataset.sign;
      update();
      save();
    };
  }
  // Lock a drag to the original endpoint even when the dots nearly touch.
  const tick=e=>{
    const box=plot.getBoundingClientRect();
    return minimum(room)+Math.round(((e.clientX-box.left)*width/box.width-margin)/spacing);
  };
  let dragging;
  plot.onpointerdown=e=>{
    if (!e.isPrimary || e.button!==0) return;
    const x=tick(e);
    dragging=pair && Math.abs(x-marks[1].value)<Math.abs(x-marks[0].value) ? 1 : 0;
    plot.setPointerCapture(e.pointerId);
    move(dragging,x);
  };
  plot.onpointermove=e=>{if (plot.hasPointerCapture(e.pointerId)) move(dragging,tick(e));};
  update();
  reader.room(room.task,rule,instruction);
}

// A separate probe tests the original inequality without changing the answer.
export function trial(room,{marks},modal) {
  const rule=ruleText(room);
  modal('Test a value',`<p>${room.task}</p><div class="formula">${rule}</div>
    <div class="probe"><div id="trialPlot"></div>
    <label for="probe">Try <output id="sample"></output></label>
    <input type="range" id="probe" min="${minimum(room)}" max="${maximum(room)}" step="0.5" value="${marks[0].value}">
    <p id="verdict" aria-live="polite"></p></div>
    <button class="wide primary" data-do="close">Back to my line</button>`,room.task,rule);
  const input=$('#probe');
  input.oninput=()=>{
    const x=input.valueAsNumber;
    const {valid,text}=checkValue(room,x);
    $('#trialPlot').innerHTML=graph(room,marks,x);
    $('#sample').textContent='x = '+number(x);
    $('#verdict').textContent=text+'. This value '+(valid?'works.':'fails the rule.')+' Your line '+(inRange(marks,x)?'includes':'excludes')+' it.';
  };
  input.oninput();
}
