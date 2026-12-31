// Edit this file first. See docs/authoring.md for the field guide.
// Optional artwork directions, extra lines and pronunciations go in export const media (docs/media.md).
// Positions are [centre X, centre Y, width, height] on the 800 by 440 stage.
export const meta = {
  title: 'The Class Photo',
  topic: 'Multiplication and division',
  description: 'Help Nia send a class photo from Aster to the Meridian.',
  coverAlt: 'The glass domes of Aster at sunset',
  sample: true
};

// Place, speaker, spoken line, art filename without .webp
export const shots = [
  ['Aster  /  School', 'Nia', 'Our class is taking a photo today. I want one with everyone in it. Even the crew up in orbit.', 'approach'],
  ['Landing pad', 'Pip', 'If we time it just right the Meridian will be in the picture. We need to signal Rae first.', 'pad']
];

export const rooms = [
  {
    id: 'pad', title: 'Signal Pad', needs: [],
    goal: 'Send a flash to Rae', device: 'Lamps', at: [396,250,350,128],
    speaker: 'Pip', line: 'The lamps need a new fuse. Check the orange case.',
    tool: {name: 'Lamp fuse', icon: 'fuse', at: [115,365,200,120]},
    clue: ['Log', 'Rae saw our test flash all the way from orbit.', [688,243,152,142]],
    puzzle: {
      question: 'Each of the 4 lamps will flash 6 times. How many flashes will Rae see in all?',
      answer: 24,
      hints: ['Count six flashes for each lamp.', 'Add 6 + 6 + 6 + 6.']
    },
    action: 'Flash the lamps', result: 'She saw us! Find the batteries and set up the lights in either order.'
  },
  {
    id: 'store', title: 'Battery Store', needs: ['pad'],
    goal: 'Charge the camera', device: 'Charger', at: [416,236,240,224],
    speaker: 'Rae', line: 'I can see you from here. Is that Pip trying to wave with both arms?',
    clue: ['Case', 'One of these batteries used to power my first camera.', [122,320,170,140]],
    puzzle: {
      question: 'Share 18 batteries equally between 3 cameras. How many go in each?',
      choices: ['3', '6', '9'], answer: '6',
      hints: ['Try putting one in each camera at a time.', 'Which number multiplied by 3 gives 18?']
    },
    action: 'Load the cameras', result: 'All three cameras are ready. Better check your smile.'
  },
  {
    id: 'nursery', title: 'Greenhouse', needs: ['pad'],
    goal: 'Light the back row', device: 'Lights', at: [445,94,370,126],
    speaker: 'Nia', line: 'Our leaves are turning gold. Can we get some of that light on our faces?',
    clue: ['Plants', 'Every seedling has the name of a classmate.', [570,350,206,150]],
    puzzle: {
      question: 'Each of the 3 lights has a pair of bulbs. How many bulbs should we switch on?',
      answer: 6,
      hints: ['Each pair has two bulbs.', 'Count in twos three times.']
    },
    action: 'Switch on the lights', result: 'The light reaches the very back row.'
  },
  {
    id: 'camera', title: 'Class Photo', needs: ['nursery','store'],
    goal: 'Catch the Meridian in the sky', device: 'Timer', at: [387,240,244,182],
    speaker: 'Nia', line: 'Pip, come and stand with me. We can put the camera on a timer.',
    clue: ['Drawing', 'Somebody drew a tiny ship above the whole class.', [660,237,152,146]],
    puzzle: {
      question: 'Rae will fly past in 15 seconds. The timer ticks every 3 seconds. How many ticks should we set?',
      answer: 5,
      hints: ['One tick takes 3 seconds. Two take 6 seconds.', 'Count 3, 6, 9, 12, 15.']
    },
    action: 'Start the timer', result: 'Click! There is a bright streak above the glass.'
  }
];

export const ending = {
  title: 'Everyone made it', art: 'photo', speaker: 'Nia',
  line: 'I printed a copy for Rae. She circled the tiny dot in the sky and wrote, “That’s me waving back.”'
};
