// Each rule compares a × x + b with one limit, or with both landing limits.
// A signed reading can change continuously between the marks on the scale.
export const opening = [
  ['Aster  /  First light', 'Nia', 'Grandad woke me up before dawn. “Listen,” he said. Somewhere above the clouds, a bicycle bell rang twice.', 'clouds'],
  ['Aster School  /  Seven years ago', 'Nia', 'We put that bell on Ruby, our mail airship. The day we went underground, we each posted a letter to our future self.', 'letters'],
  ['Signal Tower', 'Pip', 'Ruby’s been circling for seven years! The storm drowned out our signal. She still thinks the school is closed.', 'tower'],
  ['Meridian  /  Rescue crew', 'Nia', 'I drew a pear on my envelope. I can’t remember what I wrote inside. Will you help us bring the post home?', 'hangar']
];

export const rooms = [
  {
    id:'tower', title:'Signal Tower', needs:[], device:'Radio', goal:'Find Ruby',
    station:[555,267,360,242], clueAt:[181,151,225,187],
    speaker:'Pip', line:'I can hear the bell, but the words are all crackle. Let’s fit a fresh coil and filter out the weak signals.',
    ready:'The coil is in! Lots of signal strengths can work. An inequality tells the radio which ones to accept.',
    clue:['Dish', 'The dish has turned all the way round since breakfast. Something up there keeps flying in a circle.'],
    gear:{id:'coil', name:'Radio coil', use:'tower', at:[123,351,212,118], detail:'A spool of copper wire for the radio in the Signal Tower.'},
    task:'The radio accepts every signal with a strength x of at least 3. Which readings get through?',
    rule:{a:1, b:0, limits:[['≥',3]]}, action:'Tune the radio',
    steps:[
      ['At least 3', 'Try a reading of 2, then 3, then 4. Which is the first one the radio accepts?'],
      ['3 ≥ 3', 'The little bar under the sign allows equality. A solid dot includes 3 itself.'],
      ['x ≥ 3', 'Move the dot to 3. Choose ≥ to shade the line to the right, towards larger numbers.']
    ],
    result:'There! “Delivery for Aster School. Is anybody home?” I’ve sent back a very loud YES.'
  },
  {
    id:'hangar', title:'Hangar', needs:['tower'], device:'Lever', goal:'Launch the shuttle',
    station:[680,243,164,324], clueAt:[277,248,421,197],
    speaker:'Rae', line:'That windsock is flapping like a sock on a washing line. I’ll take off as soon as the wind drops.',
    clue:['Shuttle', 'A paper aeroplane is wedged under the seat. Under one wing, someone has written “First flight, Nia”.'],
    task:'The launch lever unlocks when the wind reading x is less than 6. Mark all the readings that allow takeoff.',
    rule:{a:1, b:0, limits:[['<',6]]}, action:'Take off',
    steps:[
      ['Below 6', 'The lever still sticks at exactly 6. Would a reading of 5 work? What about 5.5?'],
      ['5.5 < 6', 'Use an open dot at 6 to leave out 6 itself. All smaller readings work, even those between 5 and 6.'],
      ['x < 6', 'Choose <. Put the open dot at 6 with the shading pointing left.']
    ],
    result:'Wheels up! Look at the school from here. The domes look like drops of water on a leaf.'
  },
  {
    id:'cockpit', title:'Flight Deck', needs:['hangar'], device:'Yoke', goal:'Climb above the cloud',
    station:[369,336,309,126], clueAt:[657,310,209,111],
    speaker:'Rae', line:'The airship is just above us. We can ride this rising air part of the way. How much lift do I need from the shuttle?',
    clue:['Map', 'Seven loops in pencil, each a little wider than the last. Every winter Ruby looked further afield for the school.'],
    task:'Rising air adds 3 to our lift setting x. Total lift must be greater than 7. Find all the settings that work.',
    rule:{a:1, b:3, limits:[['>',7]]}, action:'Climb through',
    steps:[
      ['x + 3 > 7', 'Undo the extra 3 to find the limit for x. Subtract the same amount from both sides.'],
      ['x + 3 − 3 > 7 − 3', 'Subtracting shifts both numbers equally along the line. The sign keeps pointing the same way.'],
      ['x > 4', 'At 4, total lift is only 7. Leave 4 out with an open dot and shade towards larger numbers.']
    ],
    result:'There she is, just off our wing! We need steady fans and a long enough cable. Pick either job on the map.'
  },
  {
    id:'fans', title:'Engine Room', needs:['cockpit'], device:'Fans', goal:'Steady the shuttle',
    station:[517,217,440,268], clueAt:[91,173,157,177],
    speaker:'Pip', line:'Every time Rae opens the hatch, I roll across the floor. Can you get all three fans running together?',
    clue:['Porthole', 'An envelope is stuck to the outside of the glass. It’s empty. Inside, a tiny spider has made a web shaped like a parachute.'],
    gear:{id:'wrench', name:'Spanner', use:'bridge', at:[101,346,168,117], detail:'The square jaws fit the clamps on the Sky Bridge.'},
    task:'Each of three fans draws the same power x. The total can be at most 15. Which power settings are allowed?',
    rule:{a:3, b:0, limits:[['≤',15]]}, action:'Start the fans',
    steps:[
      ['3x ≤ 15', 'At most means the total can reach 15. Three equal fans share that allowance.'],
      ['3x ÷ 3 ≤ 15 ÷ 3', 'Divide both sides by positive 3. Each fan gets a third, and the sign keeps its direction.'],
      ['x ≤ 5', 'Three lots of 5 make exactly 15. Include 5 with a solid dot and shade to the left.']
    ],
    result:'Level at last. I’m staying right where I am. On purpose, this time.'
  },
  {
    id:'winch', title:'Winch Bay', needs:['cockpit'], device:'Drum', goal:'Reach the airship',
    station:[193,225,328,254], clueAt:[433,324,119,150],
    speaker:'Nia', line:'See that little ring on the door? Grandad taught me to toss a rope through it. I practised on his hat.',
    clue:['Hook', 'The yellow paint has worn off the tip. Nia says the first thing she ever caught was Grandad’s washing.'],
    task:'Each turn pays out 2 metres of cable. One metre is already out. How many turns x give us at least 13 metres?',
    rule:{a:2, b:1, limits:[['≥',13]]}, action:'Send the hook',
    steps:[
      ['2x + 1 ≥ 13', 'We already have 1 metre. Subtract 1 from each side to find how much more cable we need.'],
      ['2x ≥ 12', 'Each turn gives 2 metres. Divide both sides by 2 to find the smallest number of turns.'],
      ['x ≥ 6', 'Six turns give 12 metres plus the first metre. Include 6 and every larger number of turns.']
    ],
    result:'Straight through the ring! A bell just rang on the other side of the door. I’d know that sound anywhere.'
  },
  {
    id:'bridge', title:'Sky Bridge', needs:['fans','winch'], device:'Clamps', goal:'Close the gap',
    station:[156,316,196,154], clueAt:[696,234,154,186], scout:397,
    speaker:'Rae', line:'Ruby is drifting towards us. Set the clamps to lock as soon as the gap is small enough for the bridge.',
    ready:'The spanner fits. Let’s set the clamps.',
    clue:['Hatch', 'There’s a dent just the size of a bicycle handlebar. So that’s where the rest of the bike went.'],
    task:'The gap starts at 12 metres and shrinks by 2 metres per second. After how many seconds x is it at most 4 metres?',
    rule:{a:-2, b:12, limits:[['≤',4]]}, action:'Lock the bridge',
    steps:[
      ['12 − 2x ≤ 4', 'As time goes up, the gap goes down. A longer wait makes a smaller gap. First subtract 12 from both sides.'],
      ['−2x ≤ −8', 'Divide both sides by −2. Multiplying or dividing by a negative number reverses the order. For example, 2 < 5 becomes −2 > −5.'],
      ['x ≥ 4', 'The sign flips to ≥. At 4 seconds the gap is 4 metres. At 5 seconds it’s only 2. Both are small enough.']
    ],
    result:'Clamps locked. Pip’s already across. He says the whole cabin smells of pencil shavings.'
  },
  {
    id:'vault', title:'Mail Room', needs:['bridge'], device:'Safe', goal:'Thaw the lock',
    station:[181,221,239,198], clueAt:[489,150,219,186], after:'open',
    speaker:'Pip', line:'I found the school post! The safe is iced shut. My little screwdriver is frozen to it, too.',
    clue:['Pigeonholes', 'The bottom row is just the right height for a six-year-old. One slot has a pear instead of a name.'],
    task:'The lock reads 4 degrees plus twice the heater setting x. It opens above −2 degrees. Find all the possible settings.',
    rule:{a:2, b:4, limits:[['>',-2]]}, min:-8, action:'Open the safe',
    steps:[
      ['2x + 4 > −2', 'Subtract 4 from each side. Start at −2 on the number line and move 4 places left.'],
      ['2x > −6', 'Divide both sides by 2. The number you divide by is positive, so the sign stays the same even though −6 is negative.'],
      ['x > −3', 'At −3 the lock reads exactly −2, still too cold. Use an open dot at −3. Shade right, towards −2, −1 and beyond.']
    ],
    result:'A whole class of letters, tied with red string. And on the very top, one small yellow pear.'
  },
  {
    id:'helm', title:'Ruby’s Helm', needs:['vault'], device:'Helm', goal:'Land at Aster School',
    station:[675,289,216,212], clueAt:[405,193,246,120], scout:128, after:'orchard',
    speaker:'Nia', line:'I’m at the wheel. I can see Grandad standing by the pear tree. He’s got his old bicycle out!',
    clue:['Runway', 'People are holding lanterns all the way to the school. Each one is waiting for a letter.'],
    task:'Landing speed is twice the dial setting x plus 1. It must be at least 5 and strictly below 15. Mark the whole safe range.',
    rule:{a:2, b:1, limits:[['≥',5],['<',15]]}, action:'Deliver the post',
    steps:[
      ['5 ≤ 2x + 1 < 15', 'Both limits must hold at once. We may land at 5, but 15 is too fast. Subtract 1 from all three parts.'],
      ['4 ≤ 2x < 14', 'Divide all three parts by positive 2. Keep the bar under the first sign.'],
      ['2 ≤ x < 7', 'Read the lower limit from either side. 2 ≤ x means x ≥ 2, so include 2. The upper limit is x < 7, so leave 7 out. Shade between the dots.']
    ],
    result:'We’re home. Grandad fits the bell back on his bike and rings it twice. This time a hundred bicycle bells answer.'
  }
];

export const ending = 'Under the pear tree I unfold my letter. “Dear older me, did our seed grow? I’ve forgotten what wind sounds like in leaves. Can you write it down for me?”\n\nGrandad hands me a pencil. Just then a breeze comes up. We sit very still and listen.';
export const replies = [
  ['Draw the sound', 'I draw a hundred little green commas, all leaning the same way. Grandad says it’s the first letter he’s ever heard.'],
  ['Press a blossom', 'I press a blossom into the paper. A petal slips out on the breeze and lands on Grandad’s nose. We both sneeze.'],
  ['Fold a plane', 'I fold my reply into a little plane. The wind lifts it over the fence and straight through the open school window.']
];
