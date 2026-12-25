// Each reading is [x coefficient, y coefficient, total]. All values are whole numbers.
export const rooms = [
  {
    id:'pier', title:'Moon Pier', device:'Lamps', needs:[],
    goal:'Light the way down', speaker:'Nia',
    line:'That little whale keeps circling the pier. She won’t dive into the dark. Can you turn on the lamps?',
    clue:['Tracks','Two trails of bubbles. The big ones go under the ice. The little ones stop here.'],
    part:'fuse',
    task:'Use + and − to set the blue lamp (x) and gold lamp (y). Make both rows match.',
    rows:[[1,1,7],[2,1,10]], mode:'combine', action:'Light the pier',
    hints:[
      ['A   x + y = 7\nB   2x + y = 10','Both rows have one y. In B, 2x means x + x. Which extra tile does B have?'],
      ['B − A\n(2x + y) − (x + y) = 10 − 7','Tap B − A. Take away one x and one y. That leaves one x. Subtract the totals too.'],
      ['x = 3\n3 + y = 7','Set x to 3. Row A says x + y = 7. What do you add to 3 to make 7?']
    ],
    result:'There she is, just under the rail! Tap the calf to say hello. I think she wants us to follow.'
  },
  {
    id:'bell', title:'Dive Bell', device:'Tanks', needs:['pier'],
    goal:'Steady the dive bell', speaker:'Pip',
    line:'We’re tipping to the left. I just slid all the way across the floor. Twice. Is she watching me through the window?',
    clue:['Gauge','The top dial shows how much water is in both tanks together. The bottom dial shows how much more is on the left.'],
    task:'Put 9 litres of water into two tanks. The left tank (x) needs 3 litres more than the right (y).',
    rows:[[1,1,9],[1,-1,3]], mode:'combine', action:'Start the dive',
    hints:[
      ['A   x + y = 9\nB   x − y = 3','A adds y. B takes away y. What happens if you add A and B together?'],
      ['A + B\n2x = 9 + 3','Tap A + B. The y and −y cancel out. Only x + x is left. This way of removing a letter is called elimination.'],
      ['2x = 12   →   x = 6\n6 + y = 9','Divide 12 by 2. That gives 6 litres on the left. How much of the 9 litres goes on the right?']
    ],
    result:'We’re level! Something rolled out from under my seat. Is that Tess’s listening coil?'
  },
  {
    id:'post', title:'Listening Post', friend:'Tess', needs:['bell'], part:'coil',
    goal:'Help Tess listen', speaker:'Tess',
    line:'I need my listening coil to hear the baby whale. I left it in the dive bell. Can you get it?',
    clue:['Log','Each baby whale, or calf, learns a call from its mum. That’s how they find each other.'],
    result:'There! One short call, then a long one. I hear it again past the Frost Gate. Clear the forest and the mill in any order.'
  },
  {
    id:'kelp', title:'Kelp Forest', device:'Fans', needs:['post'],
    goal:'Part the kelp', speaker:'Tess',
    line:'She’s stuck in the kelp. Use the fans to move the seaweed gently so we don’t scare her.',
    clue:['Seaweed','Look at those tiny lights. They flash in pairs when the calf calls.'],
    task:'Set the small fan (x) and large fan (y). Set y two steps higher than x.',
    rows:[[2,1,11],[-1,1,2]], mode:'sub', replace:'y', action:'Part the kelp',
    hints:[
      ['B   y = x + 2','Row B says y and x + 2 are equal. You can use one in place of the other. This is called substitution.'],
      ['2x + (x + 2) = 11\n3x + 2 = 11','Tap Replace y. Now you have 2x + x, which is 3x. Take 2 away from both sides.'],
      ['3x = 9   →   x = 3\ny = 3 + 2','Divide 9 by 3 to find x. Add 2 to get the speed of the large fan.']
    ],
    result:'She’s free! Tap the calf. She’s balancing a ribbon of kelp on her nose, and I think it’s for you.'
  },
  {
    id:'mill', title:'Current Mill', device:'Rotors', needs:['post'],
    goal:'Turn the current', speaker:'Pip',
    line:'The water keeps pushing us backwards. I’ve seen that same orange fish four times now.',
    clue:['Ribbon','This ribbon shows which way the water flows. Someone stitched a tiny whale on it.'],
    task:'Double the bottom rotor speed (y). Take away 2 to get the top speed (x). Check both rows.',
    rows:[[1,2,10],[1,-2,-2]], mode:'sub', replace:'x', action:'Turn the current',
    hints:[
      ['B   x = 2y − 2','Row B says x equals 2y − 2. Which letter in A can you replace with 2y − 2?'],
      ['(2y − 2) + 2y = 10\n4y − 2 = 10','Tap Replace x. Adding 2y and 2y gives 4y. Add 2 to both sides.'],
      ['4y = 12   →   y = 3\nx = 2 × 3 − 2','Divide 12 by 4 to find y. Double your answer and take away 2 to find x.']
    ],
    result:'The current turns. That orange fish just shot past us, facing forwards this time.'
  },
  {
    id:'gate', title:'Frost Gate', device:'Heaters', needs:['kelp','mill'],
    goal:'Open the ice channel', speaker:'Pip',
    line:'Ice has frozen the gate shut. Let’s warm it slowly. A loud crack might scare the calf.',
    clue:['Seal','Someone stamped a picture into the gate. It shows a whale swimming between two stars.'],
    task:'Set the inside heater (x) and outside heater (y). Try doubling row A to get 2x in both rows.',
    rows:[[1,1,8],[2,3,19]], mode:'scale', action:'Thaw the gate',
    hints:[
      ['A   x + y = 8\nB   2x + 3y = 19','Tap ×2 beside A. Double everything in the row, even the total. We call the new row 2A.'],
      ['2A   2x + 2y = 16\nB   2x + 3y = 19','Tap B − 2A. Taking 2x away from 2x leaves zero. What’s left when you take 2y away from 3y?'],
      ['B − 2A   →   y = 3\nx + 3 = 8','Set y to 3. Look at the first row before you doubled it. What number plus 3 makes 8?']
    ],
    result:'The old gate slides apart. There’s a brass key in the ice. Nia’s been looking for one of those.'
  },
  {
    id:'chart', title:'Chart Room', friend:'Nia', needs:['gate'], part:'key',
    goal:'Open Grandad’s chart', speaker:'Nia',
    line:'Grandad drew a map of every winter crossing. His map is locked in the table. Did you see a key at the gate?',
    clue:['Sketch','A drawing of Grandad on Moon Pier. Beneath his boots, a family of whales floats among the stars.'],
    result:'Look! Her mum is calling from the other side of the reef. Grandad marked a safe place where two paths meet.'
  },
  {
    id:'reef', title:'Mirror Reef', device:'Mirrors', needs:['chart'],
    goal:'Guide the calf', speaker:'Nia',
    line:'Which one is our calf? Only the real one can answer your light. Then let’s give her one clear path.',
    clue:['Glass','These crystals grow a layer every winter. The largest one has more rings than Grandad is years old.'],
    task:'Tilt the west mirror (x) and east mirror (y). Try making +2y in A to balance −2y in B.',
    rows:[[2,1,13],[3,-2,2]], mode:'scale', action:'Align the mirrors',
    hints:[
      ['A   2x + y = 13\nB   3x − 2y = 2','A has one y. B has −2y. What can you multiply A by to get +2y?'],
      ['2A   4x + 2y = 26\nB   3x − 2y = 2','Tap ×2 beside A. Then tap 2A + B. The +2y and −2y add up to zero, so only x is left.'],
      ['7x = 28   →   x = 4\n8 + y = 13','Divide 28 by 7 to get x. In A, 2x is now 8. What do you add to 8 to make 13?']
    ],
    result:'One beam, one little whale. Her mum’s light is just visible in the distance.'
  },
  {
    id:'trench', title:'Echo Trench', device:'Sonar', needs:['reef'],
    goal:'Separate the calls', speaker:'Tess',
    line:'I hear both of them at once! If we separate the calls, Nia can draw their paths.',
    clue:['Shell','Hold the shell up to your ear. That ticking sound is Pip trying to be very, very quiet.'],
    task:'Find the calf’s signal (x) and her mum’s (y). Multiply the rows to get the same number in front of x.',
    rows:[[2,3,24],[3,2,26]], mode:'scale', action:'Split the signals',
    hints:[
      ['A   2x + 3y = 24\nB   3x + 2y = 26','A has 2x. B has 3x. Try the × buttons to get 6x in each row.'],
      ['3A   6x + 9y = 72\n2B   6x + 4y = 52','Tap ×3 for A and ×2 for B. Tap 3A − 2B. The 6x parts cancel. Take 4y away from 9y.'],
      ['5y = 20   →   y = 4\n2x + 12 = 24','Divide 20 by 5 to get y. In A, 3y is now 12. Take 12 from 24 and divide by 2 to get x.']
    ],
    result:'Two clear calls! I’ve sent both tracks to Nia. The ice is thin enough for one opening.'
  },
  {
    id:'crossing', title:'Star Crossing', device:'Beacon', needs:['trench'],
    goal:'Bring them together', speaker:'Nia',
    line:'I can see them both! Put the beacon where their paths cross. That’s where they can surface together.',
    clue:['Stars','The stars below us aren’t reflections. A thousand tiny creatures have lit up under the ice.'],
    task:'Tap where the two lines cross to put the beacon there. Count across for x and up for y.',
    rows:[[1,1,9],[-1,1,-5]], mode:'graph', action:'Send the beacon',
    hints:[
      ['A   x + y = 9\nB   y = x − 5','The solid line is the calf’s path. The dashed line is her mum’s path. Where do the two lines meet?'],
      ['x + (x − 5) = 9\n2x = 14','You can also use the equations. Replace y in A with x − 5. Add 5 to both sides. Now 2x = 14.'],
      ['x = 7\ny = 7 − 5','Start at 0. Go 7 squares across. Work out 7 − 5 to find how many squares to go up.']
    ],
    result:'The two paths meet. Right under us, the ice starts to glow.'
  }
];

export const items = [
  {id:'fuse', name:'Lamp fuse', from:'pier', icon:'fuse', detail:'A fresh fuse for the lamps on Moon Pier.'},
  {id:'coil', name:'Listening coil', from:'bell', icon:'coil', detail:'Tess can use this coil at the Listening Post.'},
  {id:'key', name:'Brass key', from:'gate', icon:'key', detail:'A tiny whale is stamped on it. It fits the lock on Nia’s chart table.'}
];

// Each encounter is optional. The notebook remembers the chosen exchange at each stop.
export const encounters = {
  pier:{
    title:'Under the rail', image:'pier-done',
    prompt:'She follows the little patch of light from your lamp. Where will you lead her?',
    choices:[
      ['Draw a circle','She swims round your circle twice. On the third lap she rolls over and finishes it upside down.'],
      ['Light the bell','She races your light to the dive bell. A little blue nose is already at the window when you get there.','bell']
    ]
  },
  bell:{
    title:'At the window', image:'bell',
    prompt:'One enormous eye is watching you. You move your head to the left. So does she.',
    choices:[
      ['Raise a hand','You put your palm to the glass. She rests her nose against it and holds perfectly still.','hello'],
      ['Play peekaboo','You duck below the window. When you peek out, the sea is empty. Then up pops a nose, right against your glove!','hello']
    ]
  },
  post:{
    title:'The family call', image:'post-done', pattern:'sl',
    prompt:'Tess picks up the call her mum taught her. Send it back with your lamp.',
    choices:[['Echo her family','She answers you. A second, deeper call comes through the ice. For a moment her whole back shines.','calf','sl']]
  },
  kelp:{
    title:'Between the leaves', image:'kelp',
    prompt:'The kelp tightens each time she wriggles. Her eye finds your lamp through the leaves.',
    choices:[
      ['Dim the lamp','In the soft light she stops wriggling. The leaves loosen a little around her fin.'],
      ['Send our hello','Two lights shine through the green. She knows you’re here. She settles down to wait for the fans.']
    ]
  },
  ribbon:{
    title:'A gift for you', image:'ribbon',
    prompt:'A golden strand floats off her nose. She catches it, brings it back and waits for you to take it.',
    choices:[
      ['Tie it to my lamp','You knot the kelp round your lamp. She brushes the loose end with her fin and follows its golden trail.'],
      ['Save it for Mum','You point beyond the ice. She scoops the kelp back onto her nose. She’ll carry it to her mum.']
    ]
  },
  gate:{
    title:'Through the gate', image:'gate-open',
    prompt:'The channel is open. She swims half a length into the blue, then looks back at you.',
    choices:[
      ['Go beside her','You keep your lamp level with her eye. Halfway through, a warm puff of bubbles fogs your window.','hello'],
      ['Let her lead','She darts ahead. Every few strokes she flashes your hello so you can follow her through the dark.']
    ]
  },
  reef:{
    title:'The real calf', image:'reef', pattern:'hello',
    prompt:'The mirrors can copy her shape. Send the hello you taught her and watch for the one who answers.',
    choices:[['Find her in the mirrors','In the middle, one bright eye turns towards you. She sends your hello back before the light reaches the mirrors.']]
  },
  beam:{
    title:'One path of light', image:'reef-done',
    prompt:'She swims into the beam, turns back and tilts a fin towards you.',
    choices:[
      ['Wave back','You wave. She answers with a great sweep of her flipper that sends the dive bell spinning. Pip grabs a handle.'],
      ['Follow the beam','She lets you catch up, then swims just ahead. You can see the light of a much bigger whale beyond her.']
    ]
  },
  echo:{
    title:'A speck of blue', image:'trench',
    prompt:'Far above the sonar, one tiny light winks at you. The echoes make it hard to tell who’s calling.',
    choices:[
      ['Flash our hello','The little light answers straight away. The echoes are slower. You’ve found the calf’s voice.'],
      ['Switch off my lamp','In the quiet, you spot a second glow beyond the calf. Someone is answering her from across the trench.']
    ]
  },
  trench:{
    title:'Across the trench', image:'trench-done',
    prompt:'Two clear signals. Yours is the only lamp in the dark between them.',
    choices:[
      ['Call the calf','She turns at your hello. This time she sends it on across the trench, all the way to her mum.'],
      ['Call her mum','You send the family call. Her mum answers first. The calf races to join in.','trench-done','sl']
    ]
  },
  crossing:{
    title:'Just a little closer', image:'crossing',
    prompt:'She can see her mum now. They wait on opposite sides of the thick ice.',
    choices:[
      ['Show the beacon','You trace the outline of the beacon with your light. She follows it with her nose. Her mum turns too.'],
      ['Send our hello','Your little friend answers. Then, very slowly, the same two lights appear on her mum’s back.']
    ]
  }
};

export function ending(whale) {
  const ribbon = [
    'You untie the kelp from your lamp. The calf takes it gently and lays it across her mum’s back.',
    'She kept the ribbon safe all this way. Now she lays the golden kelp across her mum’s back.'
  ][whale.ribbon] || 'The calf lays her ribbon of kelp across her mum’s back.';
  return 'Two noses break the surface, so close that the spray lands on my boots. '+ribbon+' Grandad hands me his pencil. “Your turn to draw the way home.”';
}
