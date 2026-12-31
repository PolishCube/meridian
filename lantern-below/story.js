// One unlisted Meridian room. Rectangles are [centre X, centre Y, width, height].
export const meta = {
  title: 'The Lantern Below',
  topic: 'Equal groups',
  description: 'Answer a visitor at the window of an underwater lighthouse.',
  coverAlt: 'A copper-red octopus at the window of an underwater lighthouse',
  sample: false
};

export const shots = [
  ['Aster  /  Midnight watch', 'Nia', 'Pip, did you hear that? Someone’s knocking on the window. We’re thirty metres underwater.', 'lantern']
];

export const rooms = [{
  id: 'lantern', title: 'Lantern Room', needs: [], after: 'lantern-lit',
  goal: 'Answer the knocks', device: 'Lantern', at: [661,210,193,310],
  speaker: 'Nia',
  line: 'It’s Ember! She’s tapping with the tip of one arm. Let’s send back one flash for every tap.',
  clue: ['Ember', 'Four taps, then a pause. She does that three times. Each dot marks one tap.', [182,215,320,208]],
  puzzle: {
    question: 'Ember taps 3 groups of 4. How many flashes will match all her taps?',
    answer: 12,
    feedback: 'Check each group. Every tap needs a flash.',
    hints: ['Count the dots in one group. Now look at how many groups there are.', 'Count in fours. Four, eight … what comes next?']
  },
  action: 'Send flashes',
  result: 'Three groups of four made twelve flashes. Look what Ember wanted us to see!'
}];

export const ending = {
  title: 'Midnight parade', speaker: 'Nia', art: 'lantern-lit',
  line: 'Moon jellies! They were drifting past in the dark. I’m glad you woke us up, Ember.'
};

export const media = {
  style: 'An underwater lighthouse on Aster. Cold shafts of turquoise above black rocks, warm brass and salt-worn charcoal steel.',
  art: {
    cover: 'Portrait of Ember, a red Pacific octopus behind thick observation glass, with a glint of lantern light in her eye.',
    lantern: 'Inside the observation gallery, Ember curls one arm against the broad window on the left. A dark brass Fresnel lantern stands on the right. Leave open blue water between them.',
    'lantern-lit': 'The lamp glows warm honey gold. Its light reveals a procession of translucent moon jellies between Ember and the lamp.'
  }
};
