import { clamp } from './mission.js';

const minus = n => String(n).replace('-','−');
const term = (n,v) => Math.abs(n)===1 ? v : Math.abs(n)+v;
function expression(parts) {
  let s='';
  for (const [n,v] of parts) if (n) {
    s+=(n<0 ? s?' − ':'−' : s?' + ':'') + (v?term(n,v):Math.abs(n));
  }
  return s || '0';
}
export const plain = ([a,b,c]) => expression([[a,'x'],[b,'y']])+' = '+minus(c);
const replacement = ([a,b,c]) => b===1 ? expression([[-a,'x'],[c,'']]) : expression([[-b,'y'],[c,'']]);
export function equation(r,i) {
  if (i===1 && (r.mode==='sub'||r.mode==='graph')) return (r.replace||'y')+' = '+replacement(r.rows[i]);
  return plain(r.rows[i]);
}
const colour = text => text.replace(/[xy]/g,v=>'<b class="'+v+'">'+v+'</b>');
const values = ([a,b,c],x,y) => a*x+b*y-c;
export const matches = (r,d) => r.rows.map(row=>values(row,d.x,d.y)===0);
export function answer(r) {
  const [[a,b,c],[u,v,w]]=r.rows, det=a*v-b*u;
  return [(c*v-b*w)/det,(a*w-c*u)/det];
}
export function report(r,d) {
  const [a,b]=matches(r,d);
  if (a && b) return '';
  if (d.x!==d.y && matches(r,{x:d.y,y:d.x}).every(Boolean)) return 'You found the right numbers. Swap x and y.';
  if (a||b) return 'Only '+(a?'A':'B')+' matches. Try '+(r.mode==='graph'?'the point where the lines cross.':'Show me the steps.');
  return 'Neither row matches yet. ≠ means “not equal”. Try new numbers or tap Ask Pip.';
}
export function proof(r,d) {
  return r.rows.map(([a,b,c],i)=>{
    const show = (n,t) => (Math.abs(n)>1 ? Math.abs(n)+' × ':'')+t;
    let left=show(a,d.x)+(b<0?' − ':' + ')+show(b,d.y),right=c;
    if (i && (r.mode==='sub'||r.mode==='graph')) {
      left=d.y;
      right=replacement(r.rows[1]).replace('x',d.x);
      if (r.replace==='x'){left=d.x;right='2 × '+d.y+' − 2';}
    }
    return 'AB'[i]+'    '+left+' = '+right;
  }).join('\n');
}
export function draft(r) {
  return {x:0,y:0,a:1,b:1,op:'',hint:0,graph:r.mode==='graph'};
}
const scaled = (row,n)=>row.map(v=>n*v);
const named = (n,id)=>(n===1?'':n)+id;
const action = (id,title,active=false) => `<button data-op="${id}" aria-pressed="${active}">${title}</button>`;
function isolate([a,b,c],target='A') {
  const v=a?'x':'y', k=a||b;
  return colour(plain([a,b,c])+(k===1?'':'   →   '+v+' = '+minus(c/k)))+'<br>Put '+v+' = '+minus(c/k)+' into '+target+' to find '+(a?'y.':'x.');
}
// Pair off tiles with opposite signs, taking account of subtraction.
function tiles(rows,op) {
  const signs=op?op.slice(2):[1,1];
  const cancelled=[0,1].map(j=>{
    const a=rows[0][j]*signs[0],b=rows[1][j]*signs[1];
    return a*b<0 ? Math.min(Math.abs(a),Math.abs(b)) : 0;
  });
  return '<div class="tiles" aria-hidden="true">'+rows.map((row,i)=>{
    const blocks=['x','y'].map((v,j)=>Array.from({length:Math.abs(row[j])},(_,k)=>
      `<span class="${v} ${k<cancelled[j]?'cut':''}">${row[j]*signs[i]<0?'−':''}${v}</span>`).join('')).join('');
    return `<div><strong>${signs[i]<0?'−':''}${'AB'[i]}</strong>${blocks}<b>= ${minus(row[2]*signs[i])}</b></div>`;
  }).join('')+'</div>';
}
function algebra(r,d) {
  const [A,B]=r.rows;
  if (r.mode==='sub') {
    const swap=r.replace, rep=replacement(B);
    const result=d.op===swap
      ? colour(plain(A).replace(swap,'('+rep+')'))+'<br>'+isolate(A.map((v,i)=>v-B[i]),'B')
      : d.op ? 'B tells us what '+swap+' equals. Replace that letter in A.' : 'Which letter in A can you replace with '+colour(rep)+'?';
    return `<div class="ops">${['x','y'].map(v=>action(v,'Replace '+v,d.op===v)).join('')}</div><div class="result" role="status">${result}</div>`;
  }
  const a=scaled(A,d.a), b=scaled(B,d.b), an=named(d.a,'A'), bn=named(d.b,'B');
  const ops=[['sum',an+' + '+bn,1,1],['ab',an+' − '+bn,1,-1],['ba',bn+' − '+an,-1,1]];
  const op=ops.find(o=>o[0]===d.op);
  let result=r.mode==='scale'?'Multiply a row. Then add or subtract to leave one letter.':'Add or subtract A and B to leave just x or just y.';
  if (op) {
    const row=a.map((v,i)=>op[2]*v+op[3]*b[i]);
    result=row[0]&&row[1] ? colour(plain(row))+'<br>Both letters are still here. Try a different button.' : isolate(row);
  }
  const scale=r.mode==='scale' ? [a,b].map((row,i)=>{
    const id='ab'[i];
    return `<div class="scale"><span>${named(d[id],'AB'[i])} &nbsp;${colour(plain(row))}</span>${[1,2,3].map(n=>action(id+n,'×'+n,n===d[id])).join('')}</div>`;
  }).join('') : tiles(r.rows,op);
  return scale+`<div class="ops">${ops.map(([id,t])=>action(id,t,d.op===id)).join('')}</div><div class="result" role="status">${result}</div>`;
}

export function graph(r,point) {
  // Square 0..10 grid. A is solid, B dashed, so colour is never the only clue.
  const px=v=>33+21*v, py=v=>223-21*v;
  const grid=Array.from({length:11},(_,i)=>`<path stroke="#325577" d="M${px(i)} 13V223M33 ${py(i)}H243"/>
    <text x="${px(i)}" y="241">${i}</text><text x="18" y="${py(i)+4}">${i}</text>`).join('');
  const lines=r.rows.map(([a,b,c],i)=>`<path d="M33 ${py(c/b)}L243 ${py((c-10*a)/b)}" fill="none" stroke="${i?'#ffcc7b':'#70f5d7'}" stroke-width="3" stroke-dasharray="${i?'8 4':'none'}"/>`).join('');
  const x=px(point?.x??0), y=py(point?.y??0);
  const label=point?'Nia’s chart at ('+point.x+', '+point.y+')':'Tap the point where solid line A and dashed line B cross, or use the x and y buttons.';
  return `<svg id="plot" aria-label="${label}" viewBox="0 0 273 249">
    <defs><clipPath id="grid"><rect x="31" y="11" width="214" height="214"/></clipPath></defs>
    <g fill="#c6e1f8" font-size="12" text-anchor="middle">${grid}<text x="258" y="228">x</text><text x="33" y="10">y</text></g>
    <path d="M33 13V223H243" stroke="#b9daff" fill="none"/>
    <g clip-path="url(#grid)">${lines}</g><path id="guides" d="M33 ${y}H${x}V223" stroke="white" stroke-dasharray="3 3" fill="none"/>
    <g id="cursor" transform="translate(${x} ${y})"><circle r="11" stroke="white" stroke-width="2" fill="#123358aa"/><circle r="4" fill="white"/></g></svg>`;
}
function live(r,d,i) {
  const row=r.rows[i], diff=values(row,d.x,d.y);
  let goal=row[2];
  if (i && (r.mode==='sub'||r.mode==='graph')) goal=(r.replace==='x'?d.x:d.y)-diff;
  return !diff ? '✓ Match' : minus(goal+diff)+' ≠ '+minus(goal);
}
export function board(r,d) {
  const rows=r.rows.map((row,i)=>`<div class="row"><strong>${'AB'[i]}</strong><span>${colour(equation(r,i))}</span><output id="live${i}"></output></div>`).join('');
  return `<div class="bench"><div class="tabs"><small>${d.graph?'Find the crossing':r.mode==='sub'?'Replace a letter':'Find x or y'}</small>
    ${r.mode==='graph'?'':action('graph',d.graph?'Use algebra':'See graph')}</div>${rows}
    <div id="scratch">${d.graph?graph(r):algebra(r,d)}</div></div>`;
}
export function controls(r) {
  return `<p class="task">${r.task}</p><div class="pairs">${['x','y'].map(v=>`<div class="dial">
    <button data-dial="${v}-" aria-label="Decrease ${v}">−</button>
    <strong class="${v}">${v} = <span id="val${v}"></span></strong>
    <button data-dial="${v}+" aria-label="Increase ${v}">+</button></div>`).join('')}</div>
    <p id="feedback" role="status"></p>
    <button data-do="submit" class="wide primary">${r.action} <svg class="i"><use href="#arrow"/></svg></button>
    <button data-do="steps" class="wide secondary">Show me the steps</button>`;
}
export function mount(r,d,save,read) {
  const get=sel=>document.querySelector(sel);
  const host=get('#scene');
  function update(){
    for (const v of ['x','y']) {
      get('#val'+v).textContent=d[v];
      get('[data-dial="'+v+'-"]').disabled=d[v]===0;
      get('[data-dial="'+v+'+"]').disabled=d[v]===10;
    }
    r.rows.forEach((_,i)=>{
      const out=get('#live'+i);
      out.textContent=live(r,d,i);
      out.classList.toggle('match',matches(r,d)[i]);
    });
    if (d.graph) {
      const x=33+21*d.x, y=223-21*d.y;
      get('#cursor').setAttribute('transform',`translate(${x} ${y})`);
      get('#guides').setAttribute('d',`M33 ${y}H${x}V223`);
    }
    const feedback=get('#feedback');
    feedback.className='';
    feedback.textContent=matches(r,d).every(Boolean)?'Both rows match!':'';
    save();
  }
  function draw(){
    host.innerHTML=board(r,d);
    if (d.graph) {
      const plot=get('#plot');
      function drag(e){
        const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(plot.getScreenCTM().inverse());
        d.x=clamp(Math.round((p.x-33)/21));
        d.y=clamp(Math.round((223-p.y)/21));
        update();
      }
      plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);drag(e);};
      plot.onpointermove=e=>{if(plot.hasPointerCapture(e.pointerId)) drag(e);};
    }
    update();
  }
  host.onclick=e=>{
    const id=e.target.closest('[data-op]')?.dataset.op;
    if(!id) return;
    if(id==='graph') d.graph=!d.graph;
    else if(/^[ab][123]$/.test(id)) {d[id[0]]=Number(id[1]);d.op='';}
    else d.op=id;
    draw();
    read(d.graph ? get('#plot').getAttribute('aria-label') : get('.result').innerText);
    if(e.detail===0) get('[data-op="'+id+'"]')?.focus();
  };
  get('.pairs').onclick=e=>{
    const id=e.target.closest('[data-dial]')?.dataset.dial;
    if (!id) return;
    d[id[0]]=clamp(d[id[0]]+(id[1]==='+'?1:-1));
    update();
  };
  draw();
}
