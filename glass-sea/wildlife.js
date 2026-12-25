// A 600 × 330 view of the water. The outlines follow the actual openings in
// the painted rooms, including the gaps between the rails at Moon Pier.
const water = {
  pier:'M348 187L402 195V225L348 204Z M416 197L566 220V292L416 232Z M419 245L565 303V330H495L419 285Z M417 298L469 330H417Z',
  bell:'M28 136C28 78 69 31 124 31S220 77 220 136Q220 209 153 233L152 176H37Z',
  post:'M0 0H294L364 55L343 86L297 116L288 69L235 65L225 105L247 110V138L201 158L198 178L0 176Z',
  kelp:'M0 0H600V330H0Z',
  mill:'M0 0H203L193 218L130 294L0 252Z M396 0H600V239L477 278L415 265L392 117Z',
  gate:'M0 0H162L119 56L105 108L0 89Z M443 0H600V65L489 113Z',
  passage:'M215 173V142C217 18 418 18 418 142V239H218Z',
  chart:'M197 94L310 89L312 71L544 15Q560 16 556 52V148H485L476 161H395V165H202Q184 146 197 94Z',
  reef:'M156 0H442V251L391 217L323 270H233L174 231Z M0 0H70L37 72L0 133Z',
  trench:'M250 0H600V190L496 201L467 253L410 265L374 306L372 205L296 175L285 105Z',
  crossing:'M0 0H600V330H398L305 277L159 288L0 227Z'
};

// Bottom centre and width of the two foreground reef illustrations.
// The puffin and crab are painted directly into each room's lighting.
const perches = {
  kelp:['octopus',64,330,99],
  reef:['anemones',150,334,108]
};

const {sin,cos,PI}=Math;
const wrap=(v,range)=>v-Math.floor(v/range)*range;
function wash(c,top,bottom,colours){
  const g=c.createLinearGradient(0,top,0,bottom);
  colours.forEach((colour,i)=>g.addColorStop(i/(colours.length-1),colour));
  return g;
}
function shape(c,d,fill,edge,width=1){
  const path=typeof d==='string'?new Path2D(d):d;
  if(fill){c.fillStyle=fill;c.fill(path);}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke(path);}
}
function oval(c,x,y,w,h,colour){
  c.fillStyle=colour;
  c.beginPath();
  c.ellipse(x,y,w,h,0,0,2*PI);
  c.fill();
}
function glow(c,x,y,r,colour){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,colour);
  g.addColorStop(1,colour.slice(0,7)+'00');
  oval(c,x,y,r,r,g);
}

const silver=['#092b53','#3597cd','#d6fff9','#487aac'];
const amber=['#d4871c','#ffc041','#ffe895','#7c9a9c'];
const emerald=['#0a6571','#36a9a4','#8afbe4','#228ca3'];
const midnight=['#091533','#163a66','#25789b','#192543'];
const body=new Path2D('M48 0Q37 -12 14 -15Q-6 -17 -33 -3L-33 3Q-3 15 8 15Q33 14 48 0Z');
const bands=new Path2D('M-23 -6L-18 -9L-17 7Z M-13 -11L-7 -13L-5 11Z M-1 -14L5 -15L6 14Z M12 -15L18 -14L17 13Z M23 -13L27 -11L25 8Z');
const eyeLight=new Path2D('M-28 -3Q-1 -7 24 -5');

function fish(c,x,y,size,angle,phase,colour){
  c.save();
  c.translate(x,y);
  c.rotate(angle);
  const deep=colour===amber || colour===emerald;
  c.scale(size/100,Math.abs(size)*(deep?1.46:.86)/100);
  const sweep=sin(phase)*5, fork=-49-8*cos(phase);
  const fin=colour[1]+'bf';
  shape(c,`M-29 -3 Q-42 -6 ${fork} ${sweep-16}Q${fork+14} ${sweep} ${fork} ${sweep+16}Q-40 7 -29 3Z`,fin,colour[2]+'c9',1.2);
  shape(c,deep?'M-26 -6Q-15 -22 14 -12M-20 7L-22 15L4 12':'M-17 -7L-4 -22L9 -12M-9 10L-16 16L3 12',fin);
  shape(c,body,wash(c,-15,16,colour),'#c9faff99',1);
  if(colour===amber) shape(c,bands,'#092544d4');
  shape(c,eyeLight,null,'#e1ffff85',1.5);
  shape(c,`M20 2L1 ${7+sweep}L12 1Z`,fin);
  const eye=colour===midnight?7:4;
  oval(c,31,-2,eye,eye,'#061423');
  oval(c,32,-4,1.6,1.6,'#fff7db');
  if(colour===midnight){
    for(let i=0;i<6;i++) oval(c,i*9-23,6-0.005*(i*9-23)**2,2,2,'#94fdff');
  }
  c.restore();
}

// A shoal shares a current, but each fish has its own stroke and depth.
function shoal(c,t,colour,count,left,right,y,spread,length,speed){
  const w=right-left, route=w+length;
  for(let i=0;i<count;i++){
    const phase=i*2.4;
    const depth=.8+.2*cos(phase*1.6);
    const beat=t*(7+2*depth)+phase;
    const travel=t*speed+sin(t*.6)*speed*.32+route*(i+.3)/count;
    const offset=wrap(travel+4*sin(t*1.2+phase),route);
    const x=left-length/2+offset;
    const cy=y+spread*(.66*sin(phase*1.8)+.38*cos(x*.032-t*.7))+.4*sin(beat);
    c.save();
    c.globalAlpha*=Math.min(1,offset/length,(route-offset)/length)*depth*(.88+.11*sin(beat*.56));
    fish(c,x,cy,length*depth*Math.sign(speed),.13*cos(t*.9+phase)+.07*sin(beat),beat,colour);
    c.restore();
  }
}

// Propulsion comes from a closing bell. The tentacles lag behind the pulse.
function jelly(c,t,x,y,r,phase,rose=false){
  c.save();
  const cycle=t*2.6+phase, pulse=.5+.5*cos(cycle);
  const width=20+5*pulse, height=24-5*pulse;
  const rim=rose?'#ffceb0':'#affbff', light=rose?'#fa846a':'#57dfff';
  c.translate(x+7*sin(t*.41+phase),y+10*cos(t*.38+phase)+2*sin(cycle));
  c.rotate(.16*sin(t*.43+phase));
  c.scale(r/25,r/25);
  glow(c,0,-7,48,light+'36');
  for(let k=-5;k<=5;k++){
    const root=k*width*.15, len=(rose?1:.5)*(47+15*cos(k*3.6)-Math.abs(k)*3);
    const strand=new Path2D();
    strand.moveTo(root,0);
    for(let i=1;i<=14;i++){
      const f=i/14;
      const drift=sin(f*6.4-t*1.9+k*.65)*f*7+10*f*sin(t*.74+phase-f*1.5);
      strand.lineTo(root*(1-.32*f)+drift,len*f+(1-pulse)*2);
    }
    shape(c,strand,null,k%2?light+'b0':rim+'90',Math.abs(k)<2?2.5:.78);
  }
  oval(c,0,1,width,5,light+'70');
  const dome=new Path2D();
  dome.moveTo(-width,1);
  dome.bezierCurveTo(-width,-height*1.42,width,-height*1.42,width,1);
  for(let i=5;i>=-5;i-=2) dome.quadraticCurveTo(width*i/6,6,width*(i-1)/6,1);
  shape(c,dome,wash(c,-height,6,[rim,light+'91',light+'37',light+'b5',rim]),rim,1.05);
  for(let k=-4;k<=4;k++) shape(c,`M0 ${-height}Q${k*5} -14 ${k*width*.22} 1`,null,rose?'#851c4e70':rim+'57',.9);
  if(rose){
    for(let k=-4;k<=4;k++) oval(c,k*4,1.5*cos(k),1.6,2.1,'#ffdfa4ae');
  }else{
    for(let k=-1;k<=1;k+=2) for(let j=-1;j<=1;j+=2){
      c.beginPath();
      c.ellipse(k*4,-8+j*3,3.6,2.6,k*j*.45,0,PI*2);
      c.strokeStyle='#e5f8ffc7';c.lineWidth=1.25;c.stroke();
    }
  }
  c.restore();
}

// The two fins share a stroke, projected above and below the body.
function ray(c,t,x,y,size,phase){
  c.save();
  const beat=1.65*t+phase;
  c.translate(x,y+4*sin(.72*t+phase));
  c.rotate(.13*sin(.81*t+phase)-.07);
  c.scale(size/100,Math.abs(size)/100);
  const silverBlue='#a3efff';
  function wing(side){
    const tip=side*37+sin(beat)*22;
    const wrist=side*20+sin(beat+.85)*13;
    const bend=side*18+sin(beat-.85)*13;
    const reach=-33+9*side*cos(beat);
    const edge=`M30 0 C15 ${wrist} -7 ${wrist*.72} ${reach} ${tip}
      Q${reach-4} ${tip} ${reach} ${tip*.8} Q-19 ${bend} -26 1Z`;
    const colours=side>0 ? ['#e3faf1','#73cad9','#2782a4','#0b405e'] : ['#0c3455','#085382','#238db2','#b3fcf3'];
    shape(c,edge,wash(c,0,tip,colours),silverBlue+'aa',.85);
    if(side>0){
      for(let i=0;i<5;i++) shape(c,`M${8+i*3} 2q-1 3 -4 4`,null,'#0042609c',1.2);
      for(let i=0;i<13;i++) oval(c,2-i*1.8,wrist*(.22+i*.024)+sin(i*4)*1.6,.9,.72,'#064772b5');
    }
  }
  shape(c,`M-17 0 C-55 -6 -72 ${sin(beat*.6)*11} -102 ${sin(beat*.6-1)*13}`,null,'#80cbdc',1.2);
  wing(-1);
  shape(c,'M-34 0Q-24 -5 -13 -6L-20 -12Q-10 -12 -6 -7Q19 -17 32 -7Q36 -5 44 -10Q43 -4 33 -2Q36 3 44 3Q41 8 30 5Q10 11 -34 0',
    wash(c,-12,6,['#8ce6ed','#154976','#072a4a','#d9fffa']),silverBlue,.75);
  wing(1);
  oval(c,26,-4,2.7,2.3,'#03152a');
  oval(c,27,-5,1,.9,'#e6ffff');
  shape(c,'M-19 -3Q-1 -5 12 -8L7 -5L16 -5Q-5 -3 -19 -3','#97e6ee9c');
  c.restore();
}

function squid(c,t,x,y,size,phase){
  c.save();
  const jet=t*3.1+phase, fin=5*sin(jet);
  c.translate(x+9*cos(t*.61+phase),y+6*sin(t*.75+phase)+2*sin(jet));
  c.scale(size/100,size/100);
  c.rotate(.63+.18*cos(phase+t*.77));
  glow(c,0,-10,53,'#8553ff4d');
  for(let i=-3;i<=3;i++){
    const sway=sin(jet*.84-i*.91)*7;
    const end=29+(Math.abs(i)===2?23:5*cos(i));
    const d=`M${i*3} 0 C${i*3} 16 ${sway+i*7} 12 ${sway+i*4} ${end}`;
    shape(c,d,null,i%2?'#ffc9a3':'#fd8eaf',i%2?1.7:1.2);
    if(Math.abs(i)===2) oval(c,sway+i*4,end,1.6,3,'#fff2cf');
  }
  for(const dir of [-1,1]){
    const span=dir*(24+fin);
    shape(c,`M0 -52 C${span} -48 ${span} -14 0 -13Z`,
      wash(c,-52,-13,['#ffebc48f','#ff847451','#bd80ec88','#ffdb9a30']),'#a2ebffb8',1.1);
  }
  shape(c,'M0 -52 C13 -37 11 -17 8 -10 Q14 4 0 7 Q-14 4 -8 -10 C-11 -17 -13 -37 0 -52',
    wash(c,-52,7,['#fff3c6','#f36c8e','#874795','#293265','#ffa879']),'#ffd6db',1.3);
  for(let i=0;i<30;i++) oval(c,5*sin(i*3.5),-42+i,1,.9,i%3?'#89432dc9':'#ffdd97');
  shape(c,'M-2 -47Q-7 -31 -4 -15',null,'#fff3cf8e',1.75);
  for(const side of [-1,1]){
    for(let j=0;j<5;j++) oval(c,side*6,-30+j*5,1.1,1.3,'#a6ffff');
    oval(c,side*8,-4,4.6,4.1,'#ffdb9c');
    oval(c,side*8,-4,3.2,3.1,'#020e29');
  }
  c.restore();
}

function drift(c,t,count,rising=false){
  for(let i=0;i<count;i++){
    const phase=i*1.53;
    const depth=.55+.45*cos(i*53);
    const y=wrap(237*i-t*(rising?17+depth*14:2+depth*6),330);
    const x=wrap(149*i+10*sin(phase+y*.05)+t*(rising?1:5),600);
    c.globalAlpha=.19+.48*depth*(.5+.5*cos(t*1.3+phase));
    const r=.3+.88*depth;
    if(rising){
      const bubble=new Path2D();
      bubble.arc(x,y,r*1.8,0,2*PI);
      shape(c,bubble,'#77deff36','#a7e9ff',.6);
    }
    oval(c,x,y,r,r,'#ccffff');
  }
  c.globalAlpha=1;
}

function plankton(c,t,home){
  for(let i=0;i<165;i++){
    const x=wrap(i*79+t*(6+3*sin(i*5)),600);
    const current=home?300+12*sin(.025*x):228-29*cos(.011*x);
    const y=current+5*sin(x*.045-t)+sin(i*i)*18*cos(i*3.2+t*.5);
    const r=(.6+.42*sin(i*3.74))*(.66+.51*sin(t*2+i*7));
    if(i%5===0) glow(c,x,y,4*r,'#2ff5ff72');
    oval(c,x,y,1.4*r,r,'#93ffffc0');
  }
}

// Keep the foreground clear of the calf, the machinery and the ribbon.
function paint(c,t,id,done,mask){
  c.clearRect(0,0,600,330);
  c.save();
  c.clip(mask);
  if(id!=='pier') drift(c,t,id==='chart'?72:125);
  switch(id){
    case 'pier':
      shoal(c,t,done?amber:silver,15,350,587,done?231:242,18,20,32);
      break;
    case 'bell':
      shoal(c,t,amber,10,15,234,62,11,21,-26);
      jelly(c,t,done?86:175,done?126:164,done?16:11,3);
      break;
    case 'post':
      jelly(c,t,done?176:41,65,18,0,true);
      jelly(c,t,done?132:70,43,11,1);
      jelly(c,t,done?206:20,117,9,2);
      shoal(c,t,silver,12,-15,214,152,9,17,29);
      break;
    case 'kelp':
      shoal(c,t,emerald,9,182,510,53,13,22,-35);
      shoal(c,t,amber,9,-20,264,done?222:247,13,28,done?-34:22);
      break;
    case 'mill':
      shoal(c,t,silver,17,-20,217,91,19,17,done?42:-28);
      jelly(c,t,435,202,15,2.6,true);
      jelly(c,t,492,238,10,4);
      break;
    case 'gate':
      drift(c,t,110,true);
      if(done) shoal(c,t,emerald,11,188,449,192,12,21,36);
      break;
    case 'chart':
      for(let i=0;i<2;i++){
        const x=wrap(269+t*23+305*i,610)+96;
        const y=(done?88:110)+Math.max(0,335-x)*.28;
        ray(c,t,x,y,i?48:done?65:90,i*2);
      }
      shoal(c,t,silver,13,165,569,done?119:143,9,done?14:18,-34);
      break;
    case 'reef':
      shoal(c,t,amber,10,146,454,done?208:87,13,26,38);
      shoal(c,t,emerald,9,155,453,done?62:228,10,17,-27);
      break;
    case 'trench':
      shoal(c,t,midnight,13,252,567,done?122:104,17,23,-21);
      squid(c,t,423,165,68,0);
      squid(c,t,done?427:387,done?210:140,45,1.2);
      squid(c,t,386,199,38,2.1);
      squid(c,t,456,136,29,3.7);
      break;
    case 'crossing':
      if(!done){
        jelly(c,t,45,187,13,2);
        jelly(c,t,87,222,8,4,true);
      }
      plankton(c,t,done);
      break;
  }
  c.restore();
}

let frame,active;
export function wildlife(room,done,motion){
  const key=room+':'+done+':'+motion;
  if(active?.key===key && active.layer.isConnected) return;
  cancelAnimationFrame(frame);
  active?.layer.remove();
  active=null;
  if(!room) return;
  const layer=document.createElement('div');
  layer.className='wildlife';
  layer.setAttribute('aria-hidden','true');
  const canvas=document.createElement('canvas');
  canvas.width=1200;
  canvas.height=660;
  layer.append(canvas);
  if(perches[room]){
    const [src,x,y,w]=perches[room];
    const animal=new Image();
    animal.src='./art/'+src+'.webp';
    animal.alt='';
    animal.style.cssText=`left:${x/6}%;top:${y/3.3}%;width:${w/6}%`;
    layer.append(animal);
  }
  document.querySelector('#markers').before(layer);
  active={key,layer};
  const mask=new Path2D(water[room]+(room==='gate'&&done?water.passage:''));
  const context=canvas.getContext('2d');
  context.scale(2,2);
  context.lineJoin=context.lineCap='round';
  const main=document.querySelector('main'),sheet=document.querySelector('#sheet');
  let time=0,last=performance.now();
  function tick(now){
    if(!layer.isConnected) return;
    frame=requestAnimationFrame(tick);
    if(main.hidden || sheet.open || document.hidden || now-last<1000/26) return;
    time+=Math.min(80,now-last)/1000;
    last=now;
    paint(context,time,room,done,mask);
  }
  paint(context,0,room,done,mask);
  if(motion) frame=requestAnimationFrame(tick);
}
