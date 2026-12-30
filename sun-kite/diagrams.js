// All diagrams use the same scale and colour key. The text beside each
// drawing describes the selected view for players using a screen reader.
const gold='#ffcc80', mint='#89e0da', paper='#fbfbf4', dim='#b5c9dc', line='#65819a', blue='#102334';
const tag=(x,y,text,size=20,colour=paper,anchor='middle')=>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${colour}" text-anchor="${anchor}">${text}</text>`;
const path=(d,colour=gold,width=4,fill='none',extra='')=>
  `<path d="${d}" stroke="${colour}" stroke-width="${width}" fill="${fill}" ${extra}/>`;
const circle=(x,y,r,colour=line,fill='none',width=3)=>
  `<circle cx="${x}" cy="${y}" r="${r}" stroke="${colour}" stroke-width="${width}" fill="${fill}"/>`;
const ring=(colour=line,fill='none',width=3)=>circle(136,120,94,colour,fill,width);
const pin=(x=136,y=120)=>circle(x,y,5,blue,paper,1.6);
const radius=(label,colour=gold)=>path('M136 120h94',colour)+pin()+tag(184,108,label,19,colour);
const diameter=label=>path('M42 120H230',mint)+pin()+tag(136,105,label,20,mint);
const dashed='stroke-dasharray="6 6"';
const ticks=(x,y,count,spacing)=>Array.from({length:count+1},(_,i)=>path(`M${x+spacing*i} ${y-7}v14`,paper,2)).join('');
function legend(top,main,bottom) {
  return tag(375,79,top,19,dim)+tag(375,126,main,26,gold)+tag(375,163,bottom,18,paper);
}

function unroll() {
  const span=135, x=42, end=x+3.14*span;
  return tag(252,38,'One circumference',21)+path(`M${x} 69H${end}`,gold,6)
    +tag(252,122,'Three diameters and a little more',19,dim)
    +path(`M${x} 150h${span*3}`,mint,6)+path(`M${x+span*3} 150H${end}`,gold,6)
    +ticks(x,150,3,span)+ticks(end,150,0,0)
    +[0,1,2].map(i=>tag(x+(i+.5)*span,183,'d',19,mint)).join('')
    +tag(252,224,'C ÷ d = π ≈ 3.14',23,gold);
}

// Alternate equal circular sectors. As the slices get thinner, the curved
// top and bottom approach straight lines, each half a circumference long.
function pieces(count) {
  const r=104, half=r*Math.sin(Math.PI/count), h=r*Math.cos(Math.PI/count);
  const wedges=Array.from({length:count},(_,i)=>{
    const up=i%2===0, x=78+(i+1)*half, y=up?166:166-h;
    const side=up?-h:h;
    return path(`M${x} ${y}l${-half} ${side}a${r} ${r} 0 0 ${up?1:0} ${2*half} 0Z`,
      blue,1.4,up?gold:mint);
  }).join('');
  return wedges+tag(245,34,'Half the rim = π × r',20,gold)
    +path('M78 47H400',gold,2)+path('M448 62V166',mint,2)+tag(468,121,'r',22,mint)
    +tag(250,212,'Area = π × r × r',24);
}

function wheel(roll) {
  if (!roll) return ring(mint)+radius('25 cm')+legend('One turn','2 × π × r','along the rail')
    +path('M20 216H250',dim,3);
  const d=120, x=68, y=105, end=x+d*Math.PI;
  return circle(x,y,60,line,'none',2)
    +pin(x,y)+path('M68 105v60',line,3)
    +'<g class="rolling">'+circle(end,y,60,mint)+pin(end,y)
    +path(`M${end} ${y}v60`,gold,3,'none','class="spoke"')+'</g>'
    +path(`M68 166H${end}`,gold,5)+tag(254,86,'One full turn',20)
    +path('M170 109h166m-12 -10 12 10-12 10',mint,3)
    +tag(254,206,'Distance = one circumference',20,gold);
}

function sketch(id,v) {
  switch(id) {
    case 'ridge':
      if (v===2) return [ring(gold,'none',6)+pin()+legend('Around','Rim','circumference'),'The circumference is the distance around the whole wheel.'];
      if (v===1) return [ring()+path('M42 120H136',mint,3,'none',dashed)+radius('? cm')+legend('Centre to rim','Radius','one spoke'),'The dotted half and the gold spoke are the same length.'];
      return [ring()+diameter('120 cm')+legend('Through centre','Diameter','two radii'),'A diameter crosses the centre and meets the rim at both ends.'];
    case 'cable':
    case 'tower':
      if (v) return [unroll(),'Every rim is just over three diameters long. The ratio is called pi.'];
      return id==='cable'
        ? [ring(gold,'none',5)+diameter('2 m')+legend('One wrap','C = π × d','length in m'),'One wrap follows the whole gold rim. The blue line is the diameter.']
        : [ring(mint,'none',5)+radius('? m')+legend('Around','9.42 m','C = 2 × π × r'),'Work back from the blue rim to the gold radius.'];
    case 'tram':
      return [wheel(v),v?'A point on the rim touches the rail again after one full turn.':'The radius is 25 cm. The stop line is 942 cm away.'];
    case 'loft':
      if(v===1) return [pieces(8),'Turn every other slice upside down. Half the rim runs along the top.'];
      if(v===2) return [pieces(32),'Thinner slices make a better rectangle. Its height approaches one radius.'];
      return [ring(gold,'#634828')+diameter('8 m')+legend('Whole face','A = π × r²','area in m²'),'The diameter is 8 m. The radius goes halfway across.'];
    case 'arch':
    case 'outline':{
      const whole=id==='arch' && v, base=id==='outline'&&!v;
      const arc=path('M42 120a94 94 0 0 1 188 0',gold,6)
        +path('M42 120a94 94 0 0 0 188 0',whole?gold:line,whole?6:2,'none',whole?'':dashed)
        +path('M42 120H230',base?mint:line,base?5:2)+path('M136 120V26',mint,3)
        +pin()+tag(168,84,'5 m',19,mint)+(base?tag(136,153,'Base',18,mint):'');
      if(whole) return [arc+legend('All the way','2 × π × r','full rim'),'The arch makes the top half of this circle.'];
      if(base) return [arc+legend('Closed path','Arc + base','arc ≈ 15.7 m'),'The perimeter includes the curve and the straight diameter.'];
      return [arc+legend('Top half','C ÷ 2','curved part'),'The arc is the curved half of the rim.'];
    }
    case 'sail':
      return [ring(line,v?'#305556':'none')+path('M42 120H230M136 26V214',line,2)
        +path('M136 120V26A94 94 0 0 1 230 120Z',gold,3,'#604727')
        +path('M136 105h15v15',gold,2)+pin()+tag(181,147,'4 m',20,mint)
        +legend(v?'Full sail':'One panel',v?'π × r²':'A ÷ 4','four equal parts'),
        v?'Four quarter circles fit together without any gaps.':'The right angle at the centre marks one quarter of a circle.'];
    case 'ring':
      return [ring(v===2?line:gold,v===2?'none':'#664b2a')+
        (v===1?'':circle(136,120,94/3,mint,v===2?'#285455':blue,2))
        +(v===2?'':path('M136 120h94',gold,3)+tag(201,108,'3 m',18,gold))+
        (v===1?'':path('M136 120v31',mint,3)+tag(136,183,'1 m',18,mint))+pin()+
        legend(['Gold only','Outer radius','Inner radius'][v],['Disc − hole','3 m','1 m'][v],'area in m²'),
        ['Remove the small circle from the large one.','Include the centre when finding the outer disc’s area.','This small circle is the missing piece.'][v]];
    case 'beacon':
    case 'launch':{
      const lens=id==='beacon', area=lens?!v:v;
      return [ring(gold,area?'#634828':'none',area?2:6)+radius('r',mint)+
        legend(lens?'Lens area':'Chalk line',lens?'1256 cm²':'37.68 m',area?'A = π × r²':'C = 2 × π × r'),
        area?'Area covers the inside. Multiply pi by the radius squared.':'Circumference follows the rim. Multiply pi by the diameter.'];
    }
  }
}

export function diagram(l,v) {
  const [drawing,caption]=sketch(l.id,v);
  return `<svg viewBox="0 0 512 240" role="img" aria-label="${l.views[v]}. ${caption}" class="drawing">${drawing}</svg>
    <p class="caption">${caption}</p>`;
}

export function compare(r) {
  return `<svg viewBox="0 0 512 218" class="drawing" role="img" aria-label="A circle and another with twice its radius">
    ${[r,2*r].map((radius,i)=>{
      const x=i?360:132, size=radius*6.5;
      return circle(x,88,size,gold,'#654828')+path(`M${x} 88h${size}`,mint,3)+pin(x,88)
        +tag(x,194,'r = '+radius+' m',20,mint);
    }).join('')}</svg>`;
}
