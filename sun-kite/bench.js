import { $, icon } from '../shared/stage.js';
import { reader } from '../shared/reader.js';
import { check, format, lesson, pi } from './circles.js';
import { diagram, compare } from './diagrams.js';

export function mount(r,draft,save,success,retry) {
  const l=lesson(r,draft.phase);
  const firstArc=l.id==='arch';
  const task=firstArc?'Arch · 1 of 2':l.id==='outline'?'Arch · 2 of 2':r.device;
  $('#scene').innerHTML=`<div id="measure" aria-live="polite">${diagram(l,0)}</div>
    <div class="views" role="group" aria-label="Explore the diagram">
      ${l.views.map((name,i)=>`<button data-view="${i}" aria-pressed="${i===0}">${name}</button>`).join('')}
    </div>`;
  $('#scene').onclick=e=>{
    const button=e.target.closest('[data-view]');
    if (!button) return;
    for (const b of $('#scene').querySelectorAll('[data-view]')) b.setAttribute('aria-pressed',String(b===button));
    $('#measure').innerHTML=diagram(l,Number(button.dataset.view));
    reader.feedback($('#measure .caption').textContent);
  };
  const hint=l.exact?'Use 3.14 for π or enter an exact answer with π.':l.id==='ridge'?'': 'Use 3.14 for π.';
  $('#panel').innerHTML=`<form id="solve" autocomplete="off">
    <small class="eyebrow">${task}</small>
    <p id="question">${l.task}</p>
    ${hint?`<p class="rule">${hint}</p>`:''}
    <label for="answer">${l.label}</label>
    <div class="stepper">
      <div><input id="answer" aria-describedby="question units" inputmode="decimal" spellcheck="false" maxlength="24"><span id="units">${l.unit}</span></div>
      ${l.extra?'<button type="button" data-symbol="+" aria-label="Add">+</button>':''}
      ${l.exact?'<button type="button" data-symbol="π" aria-label="Insert pi">π</button>':''}
    </div>
    <p id="reading" role="status"></p>
    <button class="primary wide" type="submit">${firstArc?'Fit the curve':r.action}${icon('arrow')}</button>
    <div class="work-tools"><button data-do="calc" type="button">Calculator</button>
      <button data-do="steps" type="button">Show steps</button></div></form>`;
  const input=$('#answer');
  input.value=draft.answer;
  input.oninput=()=>{
    draft.answer=input.value;
    $('#reading').textContent='';
    save();
  };
  for (const b of $('#solve').querySelectorAll('[data-symbol]')) {
    b.onclick=()=>{
      if (input.value.length<24) {
        input.setRangeText(b.dataset.symbol,input.selectionStart,input.selectionEnd,'end');
        input.oninput();
      }
      input.focus({preventScroll:true});
    };
  }
  $('#solve').onsubmit=e=>{
    e.preventDefault();
    const error=check(l,input.value);
    if (error) {
      $('#reading').className='error';
      $('#reading').textContent=error;
      $('#reading').scrollIntoView({block:'nearest'});
      reader.feedback(error);
      retry();
    } else {
      input.blur();
      success(firstArc);
    }
  };
  reader.room(l.task,hint);
}

// Small four-function calculator for devices with a decimal keyboard.
// Work left to right, with a visible pending operation and no expression evaluation.
export function calculator(modal,close) {
  const ops={'+':(a,b)=>a+b,'−':(a,b)=>a-b,'×':(a,b)=>a*b,'÷':(a,b)=>a/b};
  let left=0,op='',display='0',fresh=true;
  const keys=['C','⌫','π','÷','7','8','9','×','4','5','6','−','1','2','3','+','0','.','='];
  const labels={C:'Clear','⌫':'Delete digit','π':'3.14 for pi','÷':'Divide','×':'Multiply','−':'Subtract','+':'Add','=':'Equals'};
  modal('Calculator',`<div class="calc">
    <output aria-live="polite"></output><div class="keypad">
      ${keys.map(k=>`<button data-key="${k}" ${labels[k]?'aria-label="'+labels[k]+'"':''}>${k}</button>`).join('')}
    </div>
    <p>π uses 3.14. Operations run in order.</p>
    <button class="primary wide" id="useResult">Use result</button></div>`);
  function show() {
    $('.calc output').textContent=(op?left+' '+op+' ':'')+(fresh&&op?'':display);
    $('#useResult').disabled=display==='Error';
  }
  function enter(k) {
    if (k==='C'||display==='Error') {left=0;op='';fresh=true;display='0';}
    if (k==='π') {display=String(pi);fresh=false;}
    if (/^[0-9.]$/.test(k)) {
      if (fresh) display='0';
      fresh=false;
      if (display.length<12 && !(k==='.' && display.includes('.'))) {
        display=(display==='0'&&k!=='.'?'':display)+k;
      }
    }
    if (k==='⌫') {display=fresh?'0':display.slice(0,-1)||'0';fresh=false;}
    if (k in ops||k==='=') {
      if (op&&!fresh) {
        const value=ops[op](left,Number(display));
        display=Number.isFinite(value) && Math.abs(value)<1e12 ? format(value) : 'Error';
      }
      left=Number(display);
      op=k==='='||display==='Error'?'':k;
      fresh=true;
    }
    show();
  }
  $('.keypad').onclick=e=>{if (e.target.dataset.key) enter(e.target.dataset.key);};
  $('#useResult').onclick=()=>{
    enter('=');
    if(display==='Error') return;
    close();
    $('#answer').value=display;
    $('#answer').oninput();
  };
  $('.calc').onkeydown=e=>{
    const k=({'*':'×','/':'÷','-':'−',Backspace:'⌫'})[e.key]||e.key;
    if (keys.includes(k)) {e.preventDefault(); enter(k);}
  };
  show();
  $('.keypad button').focus({preventScroll:true});
}

export function lab(modal) {
  const note='Double the radius. The rim becomes twice as long, but it takes four times the area to cover the bigger circle.';
  modal('Double the radius',`<div class="lab"><div id="pair"></div>
    <label for="size">Small radius <strong id="sizeLabel"></strong></label>
    <input type="range" min="1" max="6" value="6" id="size">
    <div id="comparison" aria-live="polite"></div><p>${note}</p>
    <button class="primary wide" data-do="close">Back to the ridge</button></div>`,note);
  const input=$('#size');
  input.oninput=()=>{
    const r=Number(input.value);
    $('#sizeLabel').textContent=r+' m';
    $('#pair').innerHTML=compare(r);
    const rows=[['Diameter',x=>2*x,'m'],['Circumference',x=>2*pi*x,'m'],['Area',x=>pi*x*x,'m²']];
    $('#comparison').innerHTML=`<table><thead><tr><th>π ≈ 3.14</th><th>Small</th><th>Large</th></tr></thead>
      <tbody>${rows.map(([name,f,u])=>`<tr><th>${name}</th><td>${format(f(r))} ${u}</td><td>${format(f(2*r))} ${u}</td></tr>`).join('')}</tbody></table>`;
  };
  input.oninput();
}
