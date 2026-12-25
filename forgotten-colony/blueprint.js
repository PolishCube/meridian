// All plan distances use a one metre grid. Keep the examples independent of the editable plan.
const gold='#ffcb73', mint='#70f5d7', blue='#6191b6', paper='#0c1e36', white='#e6efff';
const grid = {landing:[6,4], greenhouse:[5,3], research:[7,5], habitat:[9,3], dome:[12,6], solar:[8,5]};
const paint = ['landing','greenhouse','research'];
const clamp = (n,max) => Math.max(1,Math.min(n,max));
const line=(x,y,a,b,c=blue,w=2)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const rect=(x,y,w,h,c,edge=blue)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${edge}" stroke-width="2"/>`;
const label=(x,y,t,c=white,size=30)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${c}" font-size="${size}" font-weight="600">${t}</text>`;
const circle=(x,y,r,c,stroke='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
const polygon=(points,c)=>`<polygon points="${points}" fill="${c}" stroke="#12324a" stroke-width="2"/>`;
export function blank(id) {
  return {marks:[],step:0,w:id==='dome'?12:2,h:id==='dome'?2:3};
}
function indices(id) {
  const count = {landing:20,greenhouse:15,research:35}[id];
  return Array.from({length:count},(_,i)=>i).filter(i=>id!=='research'||i>=14||i%7<4);
}
function advance(id,p) {
  if (paint.includes(id)) {
    const next = indices(id).find(i=>!p.marks.includes(i));
    if (next!==undefined) p.marks.push(next);
  } else p.step = (p.step+1) % ({solar:2,depot:4,reservoir:5}[id]);
}
function layout(id) {
  const [w,h]=grid[id], u=Math.min(600/w,289/h,91);
  const x=(800-w*u)/2,y=194-h*u/2;
  const at=(i,j)=>[x+i*u,y+j*u];
  const edges=[];
  for (let i=0;i<w;i++) edges.push([...at(i,0),...at(i+1,0)]);
  for (let i=0;i<h;i++) edges.push([...at(w,i),...at(w,i+1)]);
  for (let i=w;i>0;i--) edges.push([...at(i,h),...at(i-1,h)]);
  for (let i=h;i>0;i--) edges.push([...at(0,i),...at(0,i-1)]);
  return {w,h,x,y,u,at,edges};
}
function plot(id,p) {
  const {w,h,x,y,u,at,edges}=layout(id);
  const resize = ['habitat','dome'].includes(id);
  let g='', info='';
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const gap = id==='research' && j<2 && i>=4;
    const filled = p.marks.includes(i+j*w) && id!=='landing' || resize && i<p.w && j<p.h;
    const [a,b]=at(i,j);
    g+=rect(a,b,u,u,gap?'url(#hatch)':filled?'#196365':'#193753',gap?'#755e55':blue);
    if(filled)g+=circle(a+u/2,b+u/2,5,mint);
  }
  if (!resize) {
    g+=label(400,y-14,w+' m')+label(x-58,204,h+' m');
    if(id==='research') g+=label(x+5.5*u,y+u+8,'3 × 2',gold);
  }
  if (id==='landing') {
    edges.forEach(([a,b,c,d],i)=>{
      const dx=(c-a)*.055,dy=(d-b)*.055;
      g+=line(a+dx,b+dy,c-dx,d-dy,p.marks.includes(i)?gold:'#6791ab',16);
    });
    info=p.marks.length+' m laid   ·   Trace the edge';
  } else if (resize) {
    const [a,b]=at(p.w,p.h);
    g+=rect(x,y,p.w*u,p.h*u,'none',gold)+line(a,y,a,b,gold,7)+circle(a,b,18,gold,paper,4);
    g+=label((x+a)/2,y-12,p.w+' m',gold)+label(x-56,(y+b)/2+11,p.h+' m',gold);
    info=id==='dome' ? `Soil  ${p.w*p.h} / 24 m²     •     Fence  ${2*(p.w+p.h)} / 20 m` : `${p.w*p.h} m²   ·   Slide the gold edge`;
  } else if (id==='solar') {
    const r=x+u*w, b=y+u*h;
    g+=`<path d="M${x} ${y} V${b} H${r} Z" fill="#56e9cb66" stroke="${mint}" stroke-width="5"/>`;
    if(p.step)g+=`<path d="M${x} ${y} H${r} V${b} Z" fill="#ffcb7377" stroke="${gold}" stroke-width="5"/>`;
    g+=rect(x,b-22,22,22,'none',white);
    info=p.step?'Two equal halves   ·   8 × 5 m':'One triangle   ·   Tap to turn a copy';
  } else info=p.marks.length+' m² tiled   ·   Paint or erase squares';
  return [g,info];
}
function tank(p) {
  const len=[0,1,2,3,3.14][p.step];
  let g=circle(400,143,107,'#184165',blue,8)+line(293,143,507,143,mint,5)+label(400,128,'10 m');
  g+=`<circle cx="400" cy="143" r="107" fill="none" stroke="${gold}" stroke-width="10" transform="rotate(-90 400 143)" stroke-dasharray="${(3.14-len)*214} 690"/>`;
  g+=line(86,302,714,302,blue,10);
  if(len)g+=line(86,302,86+200*len,302,gold,10);
  for(let i=0;i<=3;i++) g+=line(86+i*200,284,86+i*200,319,white,3)+label(86+i*200,353,i*10+' m');
  return [g,p.step===4?'Around ≈ 3.14 × diameter':'Tap to unroll the edge'];
}
function crates(p) {
  let g='';
  const pos=(i,j,k)=>[375+(i-j)*61,148+(i+j)*29-k*46];
  for(let i=0;i<4;i++)for(let j=0;j<3;j++) {
    const [x,y]=pos(i,j,0);
    g+=polygon(`${x},${y} ${x+61},${y+29} ${x},${y+58} ${x-61},${y+29}`,'#476888');
  }
  for(let k=1;k<=p.step;k++)for(let i=0;i<4;i++)for(let j=0;j<3;j++){
    const [x,y]=pos(i,j,k);
    g+=polygon(`${x-61},${y+29} ${x},${y+58} ${x},${y+104} ${x-61},${y+75}`,'#26777b');
    g+=polygon(`${x+61},${y+29} ${x},${y+58} ${x},${y+104} ${x+61},${y+75}`,'#40999b');
    g+=polygon(`${x},${y} ${x+61},${y+29} ${x},${y+58} ${x-61},${y+29}`,mint);
  }
  g+=label(257,326,'4 m')+label(560,338,'3 m')+line(652,126,652,264,gold,4)+label(708,208,'3 m',gold);
  for(let i=0;i<4;i++) g+=line(640,126+i*46,664,126+i*46,gold,4);
  return [g,`${p.step} / 3 layers    ·    ${p.step*12} boxes`];
}
function drawing(id,p,tape,preview=false) {
  let [g,info]=id==='depot'?crates(p):id==='reservoir'?tank(p):plot(id,p);
  if (preview) info=info.split('   ·   ')[0];
  if(tape){
    info='Drag the tape along a row or column';
    if(tape.to){
      const {at}=layout(id);
      const [a,b]=tape.from,[c,d]=tape.to,[x,y]=at(a,b),[u,v]=at(c,d);
      g+=line(x,y,u,v,paper,16)+line(x,y,u,v,gold,9)+circle(x,y,14,white)+circle(u,v,14,gold);
      info=`Tape   ·   ${Math.abs(a-c)+Math.abs(b-d)} m`;
    }
  }
  return `<svg class="plan" viewBox="0 0 800 440" role="img" aria-label="${info}"><defs>
    <pattern id="hatch" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 20L20 0" stroke="#975d4a" stroke-width="6"/></pattern></defs>
    ${g}${label(400,409,info,mint,31)}</svg>`;
}
export function example(id,n) {
  const p=blank(id);
  const moves={landing:[6,10,20], greenhouse:[5,10,15], research:[8,15,29], solar:[0,1,1], depot:[1,2,3], reservoir:[0,2,4]}[id];
  if (moves) for(let i=0;i<moves[n];i++) advance(id,p);
  if (id==='habitat') p.w=2*(n+1);
  if (id==='dome') {p.w=[12,8,6][n];p.h=n+2;}
  return drawing(id,p,null,true);
}

export function mount(host,id,p,save) {
  let tape=null, drag=null;
  host.innerHTML='<div id="drawing"></div><div id="tools"></div>';
  const figure=host.querySelector('#drawing'), tools=host.querySelector('#tools');
  const resize=id==='habitat'||id==='dome';
  const btn=(k,t,desc=t)=>`<button type="button" data-tool="${k}" aria-label="${desc}">${t}</button>`;
  const dimension=(k,t)=>`<span>${btn(k+'-','−','Decrease '+t)}<b>${t}</b>${btn(k+'+','+','Increase '+t)}</span>`;
  function render() {
    figure.innerHTML=drawing(id,p,tape);
    const label={landing:'Lay 1 m',greenhouse:'Place tile',research:'Place tile',solar:p.step?'Remove copy':'Turn copy',
      reservoir:p.step===4?'Rewind':'Unroll rim',depot:p.step===3?'Unload':'Add layer'}[id];
    tools.innerHTML=(resize ? dimension('w','Width')+(id==='dome'?dimension('h','Depth'):'') : btn('advance',label))
      +(grid[id]?btn('tape',tape?'Done':'Tape'):'')+btn('reset','Reset');
  }
  function changed() {render(); save();}
  function size(w,h){
    p.w=clamp(w,grid[id][0]);
    p.h=id==='dome'?clamp(h,6):3;
  }
  tools.onclick=e=>{
    const k=e.target.closest('button')?.dataset.tool;
    if(!k)return;
    if(k==='tape')tape=tape?null:{};
    else {
      tape=null;
      if(k==='advance')advance(id,p);
      else if(k==='reset')Object.assign(p,blank(id));
      else {
        const delta=k[1]==='+'?1:-1;
        size(p.w+(k[0]==='w'?delta:0), p.h+(k[0]==='h'?delta:0));
      }
    }
    changed();
    if(e.detail===0)tools.querySelector('[data-tool="'+k+'"]')?.focus();
  };
  function draw(e) {
    if(e.pointerId!==drag?.pointer) return;
    const r=figure.getBoundingClientRect(), px=(e.clientX-r.left)*800/r.width, py=(e.clientY-r.top)*440/r.height;
    const {w,h,x,y,u,edges}=layout(id);
    const a=(px-x)/u,b=(py-y)/u;
    if(tape){
      const i=Math.max(0,Math.min(w,Math.round(a))),j=Math.max(0,Math.min(h,Math.round(b)));
      if(!drag.start)drag.start=[i,j];
      const [c,d]=drag.start;
      tape={from:[c,d],to:Math.abs(i-c)>Math.abs(j-d)?[i,d]:[c,j]};
    } else if(resize) size(Math.round(a),Math.round(b));
    else {
      let index=Math.floor(b)*w+Math.floor(a);
      if(id==='landing'){
        let best=62;
        index=-1;
        edges.forEach(([x,y,s,t],i)=>{
          const d=Math.hypot(px-(x+s)/2,py-(y+t)/2);
          if(d<best){best=d;index=i;}
        });
      } else if(a<0||a>=w||b<0||b>=h)return;
      if(!indices(id).includes(index))return;
      drag.add ??= !p.marks.includes(index);
      if(drag.add&&!p.marks.includes(index))p.marks.push(index);
      if(!drag.add)p.marks=p.marks.filter(i=>i!==index);
    }
    figure.innerHTML=drawing(id,p,tape);
  }
  // This surface uses captured pointers. Stop a fast stroke becoming a browser
  // fling that consumes the next tap on the controls.
  figure.addEventListener('touchmove',e=>{if(drag && e.cancelable)e.preventDefault();},{passive:false});
  figure.onpointerdown=e=>{
    if(drag || e.button!==0)return;
    if(!resize&&!tape&&!paint.includes(id)){advance(id,p);changed();return;}
    figure.setPointerCapture(e.pointerId);
    drag={pointer:e.pointerId};
    draw(e);
  };
  figure.onpointermove=draw;
  figure.onlostpointercapture=figure.onpointerup=figure.onpointercancel=e=>{
    if(drag?.pointer===e.pointerId){drag=null;changed();}
  };
  render();
}
