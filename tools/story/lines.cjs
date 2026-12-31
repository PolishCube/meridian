const path = require('node:path');

// Fixed dialogue in older DOM controllers. New stories expose these through
// guidance() or media.lines. Keep player answers and random outcomes dynamic.
const controllerLines = {
  'sky-post': {
    Pip: [
      'That doesn’t fit here. Try the big button or put the tool away.'
    ],
    Guide: [
      'Use the map to practise any puzzle or read Nia’s letter again.',
      'Set both limits. Choose whether to include each one.',
      'Move the dot and choose a sign to shade all the values that work.'
    ],
    Rae: [
      'A setting of 2 gives a speed of 5. That’s allowed, so the first dot is solid. A setting of 7 gives 15, which is too fast, so the last dot is open. Every setting between them works, even 6.9.'
    ],
    Lumen: [
      'A gold flash. Lumen lights up the next thing to try.',
      'A green flash. Lumen has saved this part of the flight in your notebook.'
    ]
  },
  'night-bloom': {
    Pip: [
      'One wrench. Just the right size, and hardly any spiders.',
      'Our wrench is missing from its slot. Even the spiders have moved out.',
      'This bolt is stuck. There might be a wrench in that case.',
      'The wrench is in your kit. Fit it to the bolt on the vent.',
      'The bolt turns freely. Now let’s test the selector before we let her through.'
    ],
    Guide: [
      'The wrench fits the bolt on the vent.',
      'Look in the orange case for a tool to loosen the vent.',
      'Fit the wrench from your kit to the vent.',
      'Look in the orange case at Fern Gate for a tool.',
      'The wrench is fitted to the vent at Fern Gate.',
      'Your seed packet is in the Notebook. Use the map to practise any puzzle.'
    ]
  },
  'sun-kite': {
    Guide: [
      'Finish the mirror in the loft before taking the reel to the arch.',
      'Use the map to revisit any puzzle, or watch the sun come down again.',
      'Use 3.14 for π or enter an exact answer with π.',
      'Use 3.14 for π.'
    ],
    Pip: [
      'The bolt is loose. Let’s measure the new spoke.',
      'The reel is in. First measure the curve, then include the rail.',
      'Try the gold button to take this tool where it belongs.',
      'A row of chalk marks on the ground shows how far the shadows reached. Kit drew one more mark for tomorrow.'
    ],
    Lumen: [
      'Follow the gold marker. I’ll keep an eye on the wind.',
      'Two flashes. I’ve marked this site on the map.'
    ]
  }
};

function additionalLines(root,report,story,notes) {
  const {slug} = report;
  const extra = [];
  const load = file => require(path.join(root,slug,file));
  const add = (at,speaker,text) => extra.push({at,speaker,text});
  if (report.format === 'starter') {
    const {guidance} = load('mission.js');
    if (!guidance) notes.push('Custom room controls. Include their spoken directions and retries in media.lines.');
    else for (const [i,r] of story.rooms.entries()) {
      for (const [action,text] of Object.entries(guidance(r))) {
        if (action === 'travel' && !i || action === 'retry' && r.puzzle.feedback) continue;
        add(r.id+' · '+action,action === 'retry' ? 'Pip' : 'Guide',text);
      }
    }
  } else if (slug === 'sky-post' || slug === 'sun-kite') {
    const sky = slug === 'sky-post';
    const {solution,notation,ruleText,lesson} = load(sky ? 'maths.js' : 'circles.js');
    for (const [i,r] of story.rooms.entries()) {
      const guide = (kind,text) => add(r.id+' · '+kind,'Guide',text);
      if (i) guide('goal',r.goal+'.');
      if (r.gear) {
        const name = r.gear.name;
        guide('case','Look in the orange case for the '+name.toLowerCase()+'.');
        add(r.id+' · pickup','Pip',name+' added to your kit.');
        if (sky) {
          add(r.gear.use+' · tool','Pip','We need the '+name.toLowerCase()+' first.');
          if (r.gear.use!==r.id) guide('location','Find the '+name.toLowerCase()+' in the '+r.title+'.');
        }
      }
      if (sky) {
        if (r.ready) add(r.id+' · ready','Pip',r.ready);
        guide('rule',ruleText(r));
        for (const [math] of r.steps) guide('equation',math);
        guide('answer',notation(solution(r)));
      } else {
        const first = lesson(r,0), last = lesson(r,1);
        for (const l of first.id === last.id ? [first] : [first,last]) {
          if (l.task !== r.task) add(r.id+' · question','Pip',l.task);
          for (const [math,text] of l.steps) {
            guide('equation',math);
            add(r.id+' · hint','Pip',text);
          }
        }
        guide('answer','Correct. '+(last.exact ? last.exact+' ≈ ' : '')+last.value+' '+last.unit+'.');
      }
    }
  } else if (slug === 'night-bloom') {
    const {problem} = load('maths.js');
    const {draft} = load('mission.js');
    // Match the fractions passed to the reader, including practice mode.
    const read = text => text.replace(/(\d+)\/(\d+)/g,'$1 out of $2');
    for (const [i,r] of story.rooms.entries()) {
      add(r.id+' · goal','Guide',r.goal+'.');
      if (i) add(r.id+' · travel','Guide',r.goal+' at '+r.title+'.');
      for (const practice of [false,true]) {
        const p = problem(r.id,draft(),practice);
        const at = r.id+(practice ? ' · practice' : '');
        add(at+' · question','Pip',read(p.question));
        for (const hint of p.hints) add(at+' · hint','Pip',read(hint));
        add(at+' · proof','Pip',read(p.proof));
      }
      // visit() keeps the space before its optional invitation.
      if (r.moth) for (const end of ['','What should we call her?'])
        add(r.id+' · moth','Nia',r.moth[2]+' '+end);
    }
    for (const name of story.names) add('ending · '+name,'Nia',story.ending.replace('Our moth',name));
  } else if (slug === 'glass-sea' && typeof story.ending === 'function') {
    for (const ribbon of [undefined,0,1]) add('ending','Nia',story.ending({ribbon}));
    for (const [id,scene] of Object.entries(story.encounters)) {
      add(id+' · encounter','Narrator',scene.prompt);
      for (const [,line] of scene.choices) add(id+' · encounter','Narrator',line);
    }
  }
  for (const [speaker,lines] of Object.entries(controllerLines[slug] || {}))
    for (const text of lines) add('game controls',speaker,text);
  return extra;
}

module.exports = {additionalLines};
