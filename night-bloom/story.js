export const title = 'The Night Bloom';
export const names = ['Honey','Flicker','Sunny'];

export const shots = [
  ['Aster  /  North ridge', 'Nia', 'Grandad planted a moon lily the night I was born. Every year on my birthday we climb up here to see if it’s going to flower.', 'dome-night'],
  ['The inner garden', 'Nia', 'This year it is. See that crack of light? By sunrise the petals will open, just for a few minutes.', 'bud'],
  ['Outside the vents', 'Rae', 'We found her pollinator. One little gold moth, stuck on the wrong side of the storm shutters. No visit, no seeds.', 'moth'],
  ['Meridian  /  Garden team', 'Pip', 'I can squeeze through the vents. She can’t. Help me work out which paths give her the best chance of getting to that flower.', 'airlock']
];

// Each scene has a device, an optional observation and a radio call with Lumen.
export const rooms = [
  {
    id:'airlock', title:'Fern Gate', needs:[], device:'Vent',
    station:[536,198,222,250], clueAt:[730,241,112,156], scout:111,
    after:'airlock-done', moth:[343,179,'Hold your sleeve still. She’s testing it with one tiny foot. Now the other five.'],
    gear:{id:'wrench', name:'Wrench', use:'airlock', at:[176,300,259,147], detail:'A heavy wrench to loosen the bolt on the vent at Fern Gate.'},
    goal:'Open a way in', action:'Open the vent',
    speaker:'Nia', line:'Her wings are wider than my hand. We need to open a whole vent for her. Try the orange case.',
    clue:['Lantern','The moth twitches her feelers when I move the lantern. If we keep the lights low, she might follow us.'],
    scan:'The vent selector spins freely. Every slot has the same chance of stopping at the pointer.',
    result:'She’s through! For a second she sat on my sleeve. There’s a gold print of a wing on it now.'
  },
  {
    id:'pool', title:'Mist Pool', needs:['airlock'], device:'Sprayer',
    station:[513,162,340,172], clueAt:[135,325,240,151], scout:110,
    after:'pool-done', moth:[241,333,'A drop rolls down the leaf. She watches her reflection slide upside down into the pool.'],
    goal:'Test the mist', action:'Set the sprayer',
    speaker:'Pip', line:'One drop on my lens and I walked into a fern. Twice. Let’s find out how often the big leaves catch the drops.',
    clue:['Leaves','The leaves overlap like roof tiles. On the underside, a little row of eggs glows like pearls.'],
    scan:'I can track individual drops. Each one will land on a leaf or fall into the pool.',
    result:'The spray has settled. She’s tucked under a leaf, drying her wings. We have time to check the bridges and the lamps in either order.'
  },
  {
    id:'bridges', title:'Twin Bridges', needs:['pool'], device:'Signpost',
    station:[403,183,264,201], clueAt:[676,78,184,128], scout:96,
    after:'bridges-done', moth:[651,184,'She flies the whole length of the handrail, dipping down to greet each light.'],
    goal:'Find the calmer route', action:'Mark the route',
    speaker:'Rae', line:'A gust just blew Pip into my backpack. The little moth needs still air. I logged the wind at both bridges.',
    clue:['Windsock','The orange sock hangs limp for a moment. From here I can see a ribbon of lights on the far bank.'],
    scan:'Rae checked one bridge more often than the other. Compare the share of calm readings at each bridge.',
    result:'We cross the east bridge single file. Halfway over, the moth catches up and flies the rest of the way in the shelter of my hood.'
  },
  {
    id:'lamps', title:'Lantern Walk', needs:['pool'], device:'Switches',
    station:[666,200,205,211], clueAt:[143,286,240,200], scout:359,
    after:'lamps-done', moth:[430,264,'Pip turns his own lamp down low. She loops around him once, then settles on his head.'],
    goal:'Light a trail', action:'Switch on the lamps',
    speaker:'Pip', line:'Some of these old bulbs won’t light. I need an estimate so I can space the working ones along her path.',
    clue:['Cable','A little brass tag on the cable says “For night walks”. Grandad strung these lamps so we could find the lily in the dark.'],
    scan:'An estimate helps us plan. The exact number that light up can change each time.',
    result:'A line of gold stretches through the trees. The moth lands on the very last lamp. Even with the power off, that one would glow.'
  },
  {
    id:'lab', title:'Pollen Lab', needs:['bridges','lamps'], device:'Microscope',
    station:[206,228,277,292], clueAt:[599,262,341,165], scout:565,
    after:'lab-done', moth:[367,239,'She leans over the microscope. One gold eye fills the entire screen.'],
    goal:'Trace the pollen', action:'Set the detector',
    speaker:'Nia', line:'She’s dusted with pollen from another garden! The microscope sorts each grain into one of three types. Part of its chart has faded.',
    clue:['Flowers','Three jars hold the first flowers grown on Aster. The third is a moon lily. Its label has Grandad’s handwriting.'],
    scan:'Every grain is counted once. The three regions of the chart must fill the whole strip.',
    result:'Moon lily pollen, all the way from the south ridge. She’s been carrying exactly what our flower needs.'
  },
  {
    id:'mast', title:'Signal Tower', needs:['lab'], device:'Signals',
    station:[562,141,211,220], clueAt:[163,326,276,159], scout:169,
    after:'mast-done', moth:[386,166,'Each time the gold lamp flashes, she opens her wings. A second signal, just for us.'],
    goal:'Rebuild the light code', action:'Send the signals',
    speaker:'Rae', line:'The tower can flash in different colours and lengths. We need to try every signal once to see which one she follows.',
    clue:['Field guide','A pencil sketch shows a gold moth with two long tails. Underneath, someone has drawn a tiny pair of boots for her.'],
    scan:'A sample space lists everything that can happen. Each signal needs one colour and one length.',
    result:'A short gold flash! She lifts straight off my shoulder and follows it into the canopy. I think she can smell the lily now.'
  },
  {
    id:'fans', title:'Wind Hall', needs:['mast'], device:'Fans',
    station:[465,220,400,213], clueAt:[146,257,162,226], scout:700,
    after:'fans-done', moth:[617,175,'She circles the open tunnel twice. Pip is still holding the lever with both claws.'],
    goal:'Find a gap in the wind', action:'Signal the crossing',
    speaker:'Pip', line:'The fans blow down separate tunnels. When a fan stops, its tunnel is safe. I’ll wait for a clear light before I wave her through.',
    clue:['Lever','The lever locks a stopped fan in place. Once we spot a gap, we can hold it open for as long as she needs.'],
    scan:'Check both fans at the same instant. One can stop while the other runs. Both can also run or stop together.',
    result:'A light goes green. I lock the fan and she sails past, close enough to tickle my antenna. The next room is full of pink light.'
  },
  {
    id:'garden', title:'Moon Garden', needs:['fans'], device:'Press',
    station:[211,266,278,192], clueAt:[605,162,241,237], scout:120,
    after:'garden-done', moth:[628,153,'There’s a second trail of gold footprints going the other way. Another visitor has found the garden.'],
    goal:'Make a stamp for the seeds', action:'Stamp the first packet',
    speaker:'Nia', line:'She’s here. If the lily makes seeds, every class will need its own stamp for a seed packet. How many different stamps can we make?',
    clue:['Moon lily','The bud trembles. The gold moth folds her wings and waits. So do we.'],
    scan:'Try the stamp press. You can use any picture with any border and any ink. The stamp you choose will go on the first packet.',
    result:'A crack of gold runs from the stem to the tip of the bud. The first petal unfolds.'
  }
];

export const ending = 'The petals open. Our moth steps right into the middle, leaving little gold footprints. Grandad hands me the first empty packet. “What shall we put on it?” I write, “Plant on your birthday.”';
