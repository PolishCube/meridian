// π is exact in the written answers. All decimal calculations use the same
// classroom approximation, including problems which start with C or A.
export const pi=3.14;
export const format=n=>String(Number(n.toFixed(8)));

const lessons={
  ridge:{
    label:'Spoke length', unit:'cm', value:60,
    views:['Diameter','Radius','Rim'],
    steps:[
      ['Diameter','The diameter goes all the way across the wheel through its centre. A spoke reaches only halfway.'],
      ['d = 2 × r','Two radii placed end to end make a diameter. Divide the full width by two.'],
      ['120 ÷ 2 = 60 cm','A 60 cm spoke reaches the rim. Two of those spokes span the full 120 cm.']
    ],
    errors:[[120,'That spans the whole wheel. One spoke stops at the centre.'],[240,'The full width is already known. Look for half of it.']]
  },
  cable:{
    label:'Cable length', unit:'m', multiple:2,
    views:['Drum','Unroll rim'],
    steps:[
      ['C ÷ d = π','The circumference is the distance around the rim. Unroll it and see how many diameters fit. It’s always a little more than three.'],
      ['C = π × d','Multiply the diameter by pi. Use 3.14 for pi when working with decimals.'],
      ['2π m ≈ 6.28 m','One turn is 3.14 times 2 metres. Two turns would take twice as much cable.']
    ],
    errors:[[3.14,'That would fit a drum 1 m across. This drum is twice as wide.'],[12.56,'The 2 m already spans the whole drum. Use it once as the diameter.']]
  },
  tram:{
    label:'Full turns', unit:'turns', value:6,
    views:['Wheel','Roll a turn'],
    steps:[
      ['d = 2 × 25 = 50 cm','One turn moves the tram one circumference. Find the full width of the wheel first.'],
      ['C ≈ 3.14 × 50 = 157 cm','That is the distance for one turn. How many lengths of 157 cm fit into 942 cm?'],
      ['942 ÷ 157 = 6 turns','Six full turns cover exactly 942 cm in our model. Multiply to check.']
    ],
    errors:[[157,'That is the distance in centimetres for one turn. How many times does it fit into 942?'],[12,'You used the radius for the width. Two radii make a diameter.']]
  },
  tower:{
    label:'Arm length', unit:'m', value:1.5,
    views:['Hoop','Unroll rim'],
    steps:[
      ['C = π × d','A tape around the rim gives the circumference. Work backwards to get the diameter.'],
      ['d ≈ 9.42 ÷ 3.14 = 3 m','The arm only goes from the middle to one side. What fraction of the diameter is that?'],
      ['r = 3 ÷ 2 = 1.5 m','To check, double 1.5 to get the diameter and multiply by 3.14. You get 9.42 m.']
    ],
    errors:[[3,'That’s the diameter. The sensor arm reaches only halfway across.'],[4.71,'You halved the rim length. Find the width across the hoop first.']]
  },
  loft:{
    label:'Mirror area', unit:'m²', multiple:16,
    views:['Mirror','8 slices','32 slices'],
    steps:[
      ['r = 8 ÷ 2 = 4 m','You’re covering a face. Measure the space inside in square metres. Start with the radius.'],
      ['A = π × r²','The slices make a shape close to a rectangle. It is about half a rim long and one radius tall. Multiply pi by the radius twice.'],
      ['16π m² ≈ 50.24 m²','Four times four is 16. Multiply by 3.14 to find the area. Squaring the radius means multiplying it by itself.']
    ],
    errors:[[25.12,'That’s the length around the edge. For the face, multiply pi by the radius twice.'],[200.96,'You squared the diameter. The radius is half that width.'],[16,'That’s the radius squared. Multiply it by pi to get the circle’s area.']]
  },
  arch:{
    label:'Curved length', unit:'m', multiple:5,
    views:['Arc','Full circle'],
    steps:[
      ['C = 2 × π × r','The arch is half of a circle. Start by finding the distance all the way around the whole circle.'],
      ['Arc = C ÷ 2','Halve the full circumference. Leave the straight rail for the next step.'],
      ['5π m ≈ 15.7 m','Half of 31.4 m gives the curved length. Now the two ends hang down to the rail.']
    ],
    errors:[[31.4,'That goes around the full circle. The arch uses just the top half.'],[25.7,'That includes the rail. First measure just the curved part.']]
  },
  outline:{
    task:'The curved strip is 5π m long (about 15.7 m). Include the straight rail across the base. What is the whole perimeter?',
    label:'Total length', unit:'m', multiple:5, extra:10,
    views:['Outline','Arc only'],
    steps:[
      ['Perimeter = arc + base','Walk the whole outline. The curved strip gets you to the other side. You still need to walk back along the rail.'],
      ['Base = 2 × 5 = 10 m','The rail is the diameter. Two radii make one diameter.'],
      ['15.7 + 10 = 25.7 m','Joining the curved lights to the straight lights closes the outline.']
    ],
    errors:[[15.7,'That’s the arc. Add the straight rail to get all the way back.'],[20.7,'The rail is two radii long. You added just one.']]
  },
  sail:{
    label:'Panel area', unit:'m²', multiple:4,
    views:['One panel','Four panels'],
    steps:[
      ['A = π × r²','The 4 m is already the radius. Find the area of the whole sail first.'],
      ['Whole sail ≈ 3.14 × 4 × 4','Four equal panels make one circle. Divide the full area by four.'],
      ['50.24 ÷ 4 = 12.56 m²','Four copies of your panel cover the whole sail. One panel has an area of 4 pi square metres.']
    ],
    errors:[[50.24,'That covers all four panels. You only need one.'],[25.12,'That covers half a sail. Split it in half again.'],[6.28,'That is a curved length. The fabric covers an area, so start with the radius squared.']]
  },
  ring:{
    label:'Gold area', unit:'m²', multiple:8,
    views:['Ring','Outer disc','Hole'],
    steps:[
      ['Gold = outer area − hole area','Imagine a full gold disc. Cut out a smaller circle to make the hole. Subtract the areas.'],
      ['A = π × 3² − π × 1²','Square each radius separately. Subtracting the radii first would give the width of the ring.'],
      ['9π − π = 8π m² ≈ 25.12 m²','The whole disc covers 28.26 square metres. Take away the hole’s 3.14 square metres.']
    ],
    errors:[[28.26,'That’s the whole outer disc. Take away the area of the hole.'],[12.56,'That’s a circle of radius 2 m. Find the areas of the two discs before subtracting.'],[3.14,'That’s the hole. Take it away from the larger disc.']]
  },
  beacon:{
    label:'Seal length', unit:'cm', multiple:40,
    views:['Lens area','Trace rim'],
    steps:[
      ['A = π × r²','The area is known. Divide by 3.14 to find the radius squared.'],
      ['1256 ÷ 3.14 = 400','Which positive number times itself gives 400? That is the radius. Double it for the diameter.'],
      ['C ≈ 3.14 × 40 = 125.6 cm','Twenty times twenty gives 400. The radius is 20 cm, so the diameter is 40 cm. Multiply by pi for the seal.']
    ],
    errors:[[400,'That’s the radius squared. Which number times itself makes 400?'],[20,'That’s the radius. Now find the distance around the edge.'],[40,'That’s the diameter. How many diameters fit around the rim?'],[62.8,'That seal only reaches halfway. Double it for the full rim.']]
  },
  launch:{
    label:'Sunlit area', unit:'m²', multiple:36,
    views:['Chalk line','Light the yard'],
    steps:[
      ['C = π × d','The chalk line gives the distance around the yard. Divide by pi to get the diameter.'],
      ['37.68 ÷ 3.14 = 12 m','Half the diameter gives a radius of 6 m. The light must cover the inside. Multiply pi by the radius squared.'],
      ['36π m² ≈ 113.04 m²','Six times six gives 36. Multiplying by 3.14 gives the area in square metres.']
    ],
    errors:[[12,'That’s the diameter in metres. Halve it before calculating the area.'],[6,'That’s the radius. Use it twice to get the area.'],[452.16,'You squared the diameter. Use half that distance for the radius.'],[37.68,'That measures the chalk line. Find how many square metres fit inside.']]
  }
};

export function lesson(room,phase=0) {
  const id=room.id==='arch' && phase ? 'outline' : room.id;
  const l=lessons[id];
  const value=l.value ?? Number(format(l.multiple*pi+(l.extra||0)));
  const exact=l.multiple ? l.multiple+'π'+(l.extra?' + '+l.extra:'') : '';
  return {...l, id, task:l.task||room.task, value, exact};
}

// Accept decimal answers and exact multiples of π separately. Comparing the
// coefficients also rules out a spurious "exact" answer like 3.14 + π for 2π.
export function check(l,raw) {
  const input=raw.trim().toLowerCase().replace(/pi/g,'π').replace(',','.');
  if (!input) return 'Enter a measurement to try it.';
  const number=/^(?:\d+(?:\.\d*)?|\.\d+)$/;
  const parts=input.split('+').map(s=>s.trim());
  let multiple=0, extra=0;
  const symbolic=input.includes('π');
  const invalid=l.exact ? 'Enter a decimal or a number followed by π. Use 3.14 for π.' : 'Enter a number without the units.';
  if (parts.length>2 || (!symbolic && parts.length>1)) return invalid;
  for (const part of parts) {
    if (part.endsWith('π')) {
      const coefficient=part.slice(0,-1).trim().replace(/[×*]$/,'').trim();
      if ((coefficient && !number.test(coefficient)) || !/^(?:\d|\.|π)/.test(part)) return invalid;
      multiple+=Number(coefficient||1);
    } else if (number.test(part)) extra+=Number(part);
    else return invalid;
  }
  if (symbolic ? multiple===l.multiple && extra===(l.extra||0) : extra===l.value) return '';
  const n=Number(format(multiple*pi+extra));
  if (symbolic && n===l.value) return 'That matches only when π is rounded. Enter the decimal, or keep π exact in your calculation.';
  const mistake=l.errors.find(([v])=>v===n);
  if (mistake) return mistake[1];
  return (n<l.value?'That’s too small. ':'That’s too large. ')+l.steps[0][1];
}
