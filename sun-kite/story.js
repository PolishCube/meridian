// Positions use the same 800 by 440 frame as the other Meridian stories.
export const title = 'The Sun Kite';
export const shots = [
  ['Aster  /  The Hollow', 'Nia', 'In winter the sun skims the tops of these cliffs. Down at school, we can go a hundred days without seeing our shadows.', 'valley'],
  ['School radio', 'Nia', 'This morning my little cousin Kit rang me. “Can we borrow the sun for ten minutes? I need to find out if I can outrun my shadow.”', 'beacon'],
  ['The old launch deck', 'Pip', 'I found your grandad’s sun kite! It’s a flying mirror. Get it up above the cliffs and we can send sunshine down to the yard.', 'launch'],
  ['Ridge Station', 'Nia', 'The storm tore a hole in the sail. Bring your tools. I’ll bring the sewing kit. We’ve got until playtime.', 'ridge']
];

export const rooms = [
  {
    id:'ridge', title:'Ridge Station', needs:[], goal:'Free the pulley', device:'Pulley',
    speaker:'Pip', line:'One bent spoke. My fault. I thought I could hold the tram still with a spanner. Can you find a bigger one?',
    gear:{id:'wrench', name:'Spanner', use:'ridge', detail:'A long spanner to loosen the bolt at the centre of the pulley.', at:[122,364,206,119]},
    station:[388,180,282,297], clueAt:[688,94,180,134],
    clue:['Windsock','That stripy sock is pointing up the valley. The wind is blowing straight towards the launch deck.'],
    task:'The wheel is 120 cm across through the centre. How long is one spoke from the centre to the rim?',
    action:'Fit the spoke', result:'It turns! The cable is moving. I’ll get my other spanner back next spring.'
  },
  {
    id:'cable', title:'Cable House', needs:['ridge'], goal:'Wind the safety cable', device:'Drum',
    speaker:'Nia', line:'Grandad always left one full turn of cable on this drum. He called it the last lap. Let’s mark where it starts.',
    station:[387,233,429,250], clueAt:[708,200,142,139],
    clue:['Gauge','There’s a gold fleck under the glass. Grandad used to come home covered in them when he worked on the kite.'],
    task:'The cable drum has a diameter of 2 m. How much cable wraps around it once?',
    action:'Mark the cable', result:'There’s our last lap. Pull the lever, Pip. I want to hear that tram bell again.'
  },
  {
    id:'tram', title:'Cliff Tram', needs:['cable'], goal:'Stop beside the tower', device:'Tram',
    speaker:'Pip', line:'The wind has covered the stop line with snow. I can count wheel turns, if you tell me when to brake.',
    station:[320,223,314,295], clueAt:[669,145,162,165],
    clue:['Track','A single set of boot prints runs along the track. The prints stop where someone made a very tidy snow angel.'],
    task:'A wheel with radius 25 cm rolls without slipping. How many full turns take the tram 942 cm to the stop line?',
    action:'Set the brakes', result:'Right on the line. That little red dot in the yard is Kit on his tricycle. He’s doing laps already.'
  },
  {
    id:'tower', title:'Wind Tower', needs:['tram'], goal:'Read the wind', device:'Sensor',
    speaker:'Pip', line:'The wind meter needs a new arm. It reaches from the centre to the hoop. I measured the rim before my tape blew away.',
    station:[419,164,268,245], clueAt:[126,90,176,132],
    clue:['Streamer','Something silver is flapping from the windsock. Good news! Pip’s tape measure has landed.'],
    task:'The hoop measures 9.42 m around its rim. What is the radius of the hoop?',
    action:'Fit the sensor', result:'A steady wind. Just enough to lift a kite. The loft doors are opening!'
  },
  {
    id:'loft', title:'Mirror Loft', needs:['tower'], goal:'Cut the mirror foil', device:'Cutter',
    speaker:'Nia', line:'Grandad built this cutter for me. At six I was in charge of collecting the shiny scraps. Today I get to make the whole mirror.',
    gear:{id:'reel',name:'Light reel',use:'arch',detail:'A reel of lights for the curved arch and the straight rail beneath it.',at:[88,355,148,123]},
    station:[416,265,435,158], clueAt:[697,164,155,138],
    clue:['Foil','The last roll is stamped with a tiny pear. That was Grandad’s way of saying he’d checked it twice.'],
    task:'The circular mirror has a diameter of 8 m. What area of foil covers its whole face?',
    action:'Cut the foil', result:'I can see the whole roof in it. We need a new sail panel and lights on the launch arch. Pick either one on the map.'
  },
  {
    id:'arch', title:'Launch Arch', needs:['loft'], goal:'Light the outline', device:'Arch',
    speaker:'Pip', line:'When the fog rolls in, these lights show us the way out. There’s a reel in the orange case back in the loft.',
    station:[363,174,498,274], clueAt:[712,166,135,145],
    clue:['Beacon','The little red lamp blinks once for every child waiting outside in the yard. Pip has lost count.'],
    task:'The arch is a semicircle of radius 5 m. How long is the curved strip of lights along the top?',
    action:'Light the arch', result:'The lights meet at the corner. Through the fog I can see a perfect little sunrise, with a line underneath.'
  },
  {
    id:'sail', title:'Sail Bench', needs:['loft'], goal:'Mend the torn sail', device:'Panel',
    speaker:'Nia', line:'I used to sit under this bench and pedal the sewing machine for Grandad. He pretended I was the engine.',
    station:[418,239,416,199], clueAt:[688,319,146,127],
    clue:['Red thread','There’s a little knot every metre. You can measure a whole hem without letting go of the needle.'],
    task:'The torn panel is a quarter of a circle with radius 4 m. What area of fabric do we need for one panel?',
    action:'Stitch the panel', result:'Pip did the pedalling this time. We’ve sewn one of his gloves into the seam. He says we can keep it.'
  },
  {
    id:'ring', title:'Hub Workshop', needs:['arch','sail'], goal:'Balance the kite', device:'Collar',
    speaker:'Pip', line:'This gold collar keeps the mirror flat. Leave a hole for the steering hub. I’d like to steer today.',
    station:[459,212,397,233], clueAt:[108,254,152,154],
    clue:['Wire','Three fine wires from the hub pull on the rim. One small tilt changes where the patch of light lands.'],
    task:'The gold ring has outer radius 3 m and inner radius 1 m. What is the area of the gold alone?',
    action:'Fasten the collar', result:'Perfect balance. One little tug and the mirror turns. Nia, can you see the school?'
  },
  {
    id:'beacon', title:'Signal Room', needs:['ring'], goal:'Send the school a signal', device:'Lamp',
    speaker:'Nia', line:'I can just make out the swings. Let’s flash the lamp twice so Kit knows we’re ready. The lens needs a new seal.',
    station:[425,170,306,291], clueAt:[121,150,145,194],
    clue:['Clock','The second hand has stopped at twelve. On the back, someone has scratched “Playtime lasts forever”.'],
    task:'The circular lens has an area of 400π cm² (about 1256 cm²). What length of seal goes once around its rim?',
    action:'Flash the lamp', result:'Two flashes back! Kit’s using the little mirror on his handlebars. He’s parked right in the middle of the yard.'
  },
  {
    id:'launch', title:'Flight Deck', needs:['beacon'], goal:'Bring the sun to school', device:'Kite', after:'yard',
    speaker:'Pip', line:'There’s the white circle the children drew around the tricycle. Set the mirror to light up exactly that much ground. I’ll let out the line.',
    station:[357,169,291,276], clueAt:[662,157,200,158],
    clue:['Tails','Nia tied on two red ribbons from the school sports day. Both say “First place”. She and Kit crossed the line holding hands.'],
    task:'The white circle around the tricycle has a circumference of 12π m (about 37.68 m). What area should the kite light up?',
    action:'Fly the sun kite', result:'Look down! The shadow of that little red tricycle stretches all the way to the swings.'
  }
];

export const ending = 'The kite pulls hard, then holds still. A patch of sunlight slips down the cliff and stops at the front wheel of Kit’s tricycle. He pedals like mad. At the far edge of the light his shadow vanishes.\n\n“I won!” he shouts. Then he backs up slowly. “Come on. Best of three.”';
