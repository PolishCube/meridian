import { $, icon } from '../shared/stage.js';
import { problem, simulate, spray } from './maths.js';

const inks = {Gold:'#a86410', Teal:'#167667', Rose:'#bb4345', Plum:'#753e83'};
const motifs = {
  Moth:'M50 44Q10 7 22 44Q25 51 36 52Q17 69 36 73L42 79L50 56L58 79L64 73Q83 69 64 52Q75 51 78 44Q90 7 50 44M50 52Q53 33 60 27M50 52Q47 33 40 27',
  Leaf:'M29 71Q14 30 74 24Q78 81 29 71M24 77L63 38M41 60L40 43M49 52L61 53',
  Star:'M50 19L59 39L82 42L65 58L69 81L50 70L31 81L35 58L18 42L41 39Z'
};
export function stamp(d,options) {
  const [picture,border,ink] = options.map((values,i) => values[d.stamp[i]]);
  const frame = border === 'Round' ? '<circle cx="50" cy="50" r="46"/>' : '<rect x="5" y="5" width="90" height="90" rx="6"/>';
  return `<svg viewBox="0 0 100 100" class="stamp" role="img" aria-label="${ink} ${picture}, ${border} border"
    fill="none" stroke="${inks[ink]}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    ${frame}<path d="${motifs[picture]}"/></svg>`;
}

function wheel(p,d) {
  const segments = p.slots.map((clear,i) => `<g transform="rotate(${i*45} 100 100)">
    <path d="M100 100 L63.26 11.31 A96 96 0 0 1 136.74 11.31 Z" stroke="#0a1e24" stroke-width="3" fill="${clear?'#63d3bf':'#485365'}"/>
    <path transform="rotate(${-i*45} 100 30)" d="${clear?'M91 31l6 6 12-13':'M93 23l14 14m0-14-14 14'}" fill="none" stroke="${clear?'#0a3835':'#f4dbcf'}" stroke-width="4.5" stroke-linecap="round"/>
    </g>`).join('');
  return `<div class="wheel">
    <svg viewBox="0 0 200 200" role="img" aria-label="${p.target[0]} clear slots and ${8-p.target[0]} blocked slots">
      ${segments}
      <g id="needle" style="transform:rotate(${d.slot<0 ? 22.5 : d.slot*45}deg)">
        <path d="M100 46 L109 104 L91 104 Z" stroke="#352009" stroke-width="2" fill="#ffdc94"/>
        <circle cx="100" cy="100" r="11" stroke="#382a17" stroke-width="3" fill="#ffe2a0"/>
      </g>
    </svg>
    <div><div class="key"><b>✓ Clear</b> <span>× Blocked</span></div>
      <button type="button" data-spin="1">Spin once</button>
      <button type="button" data-spin="100">Spin 100 times</button>
      <output id="spins"></output>
    </div></div>`;
}

function drops(d) {
  const wet = d.drops.length;
  const leaves = d.drops.filter(Boolean).length;
  return `<div class="drops" aria-hidden="true">${Array.from({length:20},(_,i) =>
    `<span class="${wet ? d.drops[i] ? 'leaf' : 'water' : ''}" style="--delay:${i*25}ms">${wet ? d.drops[i]?'L':'P' : i+1}</span>`).join('')}</div>
    <div class="key"><b>L · Leaf</b><span>P · Pool</span></div>
    ${wet ? `<output>Leaf ${leaves} · Pool ${20-leaves} · Total 20</output>` : '<button type="button" data-spray>Spray 20 drops</button>'}`;
}

const press = (attrs,label,pressed) => `<button type="button" ${attrs} aria-pressed="${pressed}">${label}</button>`;
function diagram(id,p,d) {
  switch (id) {
    case 'airlock': return wheel(p,d);
    case 'pool': return drops(d);
    case 'bridges':
      return `<div class="tracks">${p.counts.map(([calm,n],i) =>
        `<div><strong>${i?'East':'West'}</strong>${Array.from({length:n},(_,j) => `<i class="${j<calm?'calm':''}">${j<calm?'✓':'×'}</i>`).join('')}</div>`).join('')}</div>
        <div class="key"><b>✓ Calm</b><span>× Gust</span></div>
        <div class="pick">${['West','Equal','East'].map(s => press(`data-choice="${s}"`,s,d.answer===s)).join('')}</div>`;
    case 'lamps':
      return `<div class="bulbs" style="--group:${p.total}" aria-hidden="true">${'<i></i>'.repeat(p.bulbs)}</div>
        <output>${p.bulbs} lamps · ${p.lit} in every ${p.total} expected to light</output>`;
    case 'lab':
      return `<div class="types"><span>Orchid <b>${p.orchid}%</b></span><span>Iris <b>${p.iris}%</b></span><span>Moon lily <b id="lily">?</b></span></div>
        <div class="model"><i style="width:${p.orchid}%"></i><i style="width:${p.iris}%"></i><i id="fill"></i></div>
        <div class="scale"><span>0%</span><span>50%</span><span>100%</span></div><output id="total"></output>`;
    case 'mast':
      return `<div class="pairs">${p.pairs.map(([colour,length],i) => press(`data-mark="${i}"`,
        `<span class="signal ${colour}">${colour}</span>${length}`,d.marks.includes(i))).join('')}</div>
        <output id="marked"></output>`;
    case 'fans':
      return `<div class="outcomes"><span>Left ↓<br>Right →</span><b>Run</b><b>Stop</b>
        ${['Run','Stop'].map((left,row) => `<b>${left}</b>`+['Run','Stop'].map((right,col) => {
          const i = row*2+col;
          return press(`data-mark="${i}" aria-label="Left ${left}, right ${right}"`,left+' / '+right,d.marks.includes(i));
        }).join('')).join('')}</div><output id="marked"></output>`;
    case 'garden':
      return `<div class="press"><div id="print">${stamp(d,p.options)}</div>
        <div>${p.options.map((values,i) => `<label>${['Picture','Border','Ink'][i]}<select data-setting="${i}">${values.map((v,j) =>
          `<option ${j===d.stamp[i]?'selected':''}>${v}</option>`).join('')}</select></label>`).join('')}</div></div>`;
  }
}

function controls(p) {
  if (p.type === 'choice' || p.type === 'set') return '';
  const chance = p.type === 'chance';
  return `<label for="answer">${p.label}</label>
    <div class="entry">
    <input id="answer" inputmode="${chance?'decimal':'numeric'}" type="text" maxlength="16"
      autocomplete="off" spellcheck="false" aria-describedby="${chance?'formats ':''}feedback">
    ${chance ? '<button type="button" data-symbol="/" aria-label="Fraction bar">/</button><button type="button" data-symbol="%" aria-label="Per cent">%</button>' :
      '<button type="button" data-adjust="-1" aria-label="Decrease">−</button><button type="button" data-adjust="1" aria-label="Increase">+</button>'}
    </div>
    ${chance ? '<p id="formats">Fraction, decimal or percentage</p>' : ''}`;
}

function updateDisplay(id,p,d) {
  if (id === 'airlock') {
    $('#spins').textContent = d.spins ? `${d.clear} clear in ${d.spins} spins` : 'Try the wheel';
  }
  if (id === 'lamps') {
    document.querySelectorAll('.bulbs i').forEach((lamp,i) => lamp.classList.toggle('lit',i < Number(d.answer)));
  }
  if (id === 'lab') {
    const n = /^\d{1,3}\s*%?$/.test(d.answer.trim()) ? parseInt(d.answer,10) : null;
    $('#lily').textContent = n===null ? '?' : n+'%';
    $('#fill').style.width = (n || 0)+'%';
    $('#total').textContent = 'Total '+(p.orchid+p.iris+n)+'%';
  }
  if ($('#marked')) $('#marked').textContent = d.marks.length + ' selected';
}

export function mount(r,d,practice,save,submit,report) {
  let p = problem(r.id,d,practice);
  const scene = $('#scene');
  scene.innerHTML = `<section class="instrument" data-tool="${r.id}" aria-label="${p.skill}">${diagram(r.id,p,d)}</section>`;
  $('#panel').innerHTML = `<form id="solve">
    <small>${practice?'Practice':'Grade 7'} · Probability</small>
    <h2>${p.skill}</h2><p class="question">${p.question}</p>
    ${controls(p)}
    <p id="feedback" role="status"></p>
    <button type="submit" class="wide primary">${practice?'Check answer':r.action} ${icon('arrow')}</button>
    <button type="button" class="wide secondary" data-do="steps">Show me the steps</button>
  </form>`;
  const answer = $('#answer');
  function update() {
    $('#feedback').textContent = '';
    $('#feedback').className = '';
    updateDisplay(r.id,p,d);
    save();
  }
  if (answer) {
    answer.value = d.answer;
    answer.oninput = () => { d.answer=answer.value; update(); };
    for (const button of document.querySelectorAll('[data-symbol],[data-adjust]')) {
      button.onclick = () => {
        if (button.dataset.symbol) {
          if (answer.value.length < answer.maxLength) answer.setRangeText(button.dataset.symbol,answer.selectionStart,answer.selectionEnd,'end');
          answer.focus();
        } else {
          const n = parseInt(answer.value,10) || 0;
          answer.value = Math.max(0,Math.min(p.type==='percent'?100:999,n+Number(button.dataset.adjust)));
        }
        answer.oninput();
      };
    }
  }
  $('#solve').onsubmit = event => {event.preventDefault(); submit(p,d);};
  const instrument = $('.instrument');
  instrument.style.setProperty('--site','url("./art/'+r.id+'.webp")');
  let turns = 0;
  instrument.onclick = event => {
    const b = event.target.closest('button');
    if (!b) return;
    if (b.dataset.spin) {
      simulate(d,p.slots,Number(b.dataset.spin));
      turns += 2;
      $('#needle').style.transform = `rotate(${360*turns+45*d.slot}deg)`;
    } else if (b.hasAttribute('data-spray')) {
      spray(d);
      p = problem(r.id,d,practice);
      instrument.innerHTML = drops(d);
      answer.focus({preventScroll:true});
      report($('output').textContent);
    } else if (b.dataset.choice) {
      d.answer = b.dataset.choice;
      instrument.querySelectorAll('[data-choice]').forEach(el => el.setAttribute('aria-pressed',String(el===b)));
    } else if (b.hasAttribute('data-mark')) {
      const i = Number(b.dataset.mark);
      if (d.marks.includes(i)) d.marks.splice(d.marks.indexOf(i),1);
      else d.marks.push(i);
      b.setAttribute('aria-pressed',String(d.marks.includes(i)));
    }
    update();
  };
  instrument.onchange = event => {
    const select = event.target;
    d.stamp[Number(select.dataset.setting)] = select.selectedIndex;
    $('#print').innerHTML = stamp(d,p.options);
    update();
  };
  updateDisplay(r.id,p,d);
  return p;
}
