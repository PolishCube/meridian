// Store a probability as a ratio. Compare equivalent answers exactly, including
// decimal and percentage answers, without rounding to a displayed percentage.
export function readChance(input) {
  const value = input.trim();
  const ratio = /^(\d{1,6})\s*\/\s*(\d{1,6})$/.exec(value);
  if (ratio) return [+ratio[1],+ratio[2]];
  const decimal = /^(\d{1,6}(?:\.\d{1,6})?|\.\d{1,6})\s*(%?)$/.exec(value);
  if (!decimal) return null;
  const places = decimal[1].split('.')[1]?.length || 0;
  return [Number(decimal[1].replace('.','')), 10**places * (decimal[2] ? 100 : 1)];
}

export function simulate(d, slots, count, random=Math.random) {
  for (let i=0; i<count; i++) {
    d.slot = Math.floor(random()*slots.length);
    d.spins++;
    if (slots[d.slot]) d.clear++;
  }
}

export function spray(d, random=Math.random) {
  if (!d.drops.length) d.drops = Array.from({length:20}, () => random() < 0.65);
}

// Practice uses new numbers or a different event. Explanations, diagrams and
// checks are built from the same model, including the player's actual trials.
export function problem(id,d,practice=false) {
  switch (id) {
    case 'airlock': {
      const slots = practice ? [1,0,0,1,0,1,0,0] : [1,0,1,1,0,1,0,1];
      const n = slots.filter(Boolean).length;
      return {
        skill:'Simple probability', type:'chance', slots, target:[n,8],
        label:'Chance of a clear slot',
        question:`All 8 slots are equally likely. ${8-n} are blocked. What is the probability that the pointer lands on a clear slot?`,
        hints:['Probability runs from 0 (impossible) to 1 (certain). A fair wheel gives each slot the same chance.',
          `Count all the slots first. Then take away the ${8-n} blocked slots to find how many are clear.`],
        proof:`8 − ${8-n} = ${n} clear slots. That makes the chance ${n}/8 = ${n*12.5}%. The proportion in a short run of spins can differ from this.`,
        retry:`Count the clear slots on the wheel. Divide by all 8 slots, even if your test spins gave a different result.`
      };
    }
    case 'pool': {
      const leaves = d.drops.filter(Boolean).length;
      const n = practice ? 20-leaves : leaves;
      const event = practice ? 'the pool' : 'a leaf';
      return {
        skill:'Experimental probability', type:'chance', target:[n,20],
        label:'Chance of hitting '+event,
        question:`Spray 20 drops. Based on this experiment, what is the probability that a drop hits ${event}?`,
        hints:['Run the sprayer once. An experimental probability uses what actually happened during the test.',
          d.drops.length ? `You recorded ${leaves} on leaves and ${20-leaves} in the pool. Put the number that hit ${event} over the total number of drops.` : 'Count each drop once. Include both the leaves and the pool in the total.'],
        proof:d.drops.length ? `In your test, ${n} of 20 drops hit ${event}. The experimental probability is ${n}/20 = ${n*5}%. A new test can give a different estimate.` : 'Spray the drops first. Divide the number that hit the target by the total number sprayed.',
        retry:`How many drops hit ${event}? Divide that count by all 20 drops.`
      };
    }
    case 'bridges': {
      const counts = practice ? [[4,5],[7,10]] : [[6,10],[5,8]];
      const [west,east] = counts.map(([n,total]) => 100*n/total);
      const target = west > east ? 'West' : 'East';
      return {
        skill:'Comparing probabilities', type:'choice', counts, target,
        question:`West was calm on ${counts[0][0]} of ${counts[0][1]} checks. East was calm on ${counts[1][0]} of ${counts[1][1]}. Which bridge has the greater estimated chance of calm air?`,
        hints:['Different numbers of checks make it tricky to compare the counts. Write the calm share for each bridge as a fraction.',
          `Try dividing the top by the bottom in ${counts[0].join('/')} and ${counts[1].join('/')}. Multiply each result by 100 to compare percentages.`],
        proof:`West had ${counts[0].join('/')} = ${west}% calm air. East had ${counts[1].join('/')} = ${east}%. The higher rate is at the ${target} bridge.`,
        retry:'A bridge can have more calm readings simply because it had more checks. Compare the fractions of calm readings.'
      };
    }
    case 'lamps': {
      const [lit,total,groups] = practice ? [3,4,5] : [3,5,6];
      const bulbs = total*groups;
      return {
        skill:'Making predictions', type:'count', lit,total,bulbs,
        target:lit*groups, label:'Expected number of lights',
        question:`Each lamp has a ${lit}/${total} chance of lighting up. About how many of the ${bulbs} lamps would you expect to light up?`,
        hints:[`Imagine splitting all ${bulbs} lamps into groups of ${total}. On average, ${lit} in each group will light up.`,
          `Work out ${bulbs} ÷ ${total}, then multiply that many groups by ${lit}.`],
        proof:`${bulbs} × ${lit}/${total} = ${groups} × ${lit} = ${lit*groups} lamps. That’s a prediction. Chance can give us more or fewer on any one night.`,
        retry:`Your estimate needs to cover all ${bulbs} lamps. How many groups of ${total} are there?`
      };
    }
    case 'lab': {
      const [orchid,iris] = practice ? [15,55] : [35,20];
      const target = 100-orchid-iris;
      return {
        skill:'Probability models', type:'percent', orchid,iris,target,
        label:'Moon lily chance (%)',
        question:`Each grain is one type. A random grain has a ${orchid}% chance of being orchid and ${iris}% of being iris. What percentage is moon lily?`,
        hints:['The three possible outcomes cover every grain without overlap. Their probabilities must add to 1, or 100%.',
          `Add ${orchid}% and ${iris}%. How much more do you need to fill the strip to 100%?`],
        proof:`100% − ${orchid}% − ${iris}% = ${target}%. The complete model has three chances that add to 100%.`,
        retry:'A probability model covers every possibility exactly once. Try a value that takes the total to 100%.'
      };
    }
    case 'mast': {
      const colours = practice ? ['Red','Blue'] : ['Red','Gold','Blue'];
      const lengths = practice ? ['Short','Long','Double'] : ['Short','Long'];
      const pairs = ['Red','Gold','Blue'].flatMap(colour => ['Short','Long','Double'].map(length => [colour,length]));
      const target = pairs.flatMap(([c,l],i) => colours.includes(c) && lengths.includes(l) ? [i] : []);
      return {
        skill:'Sample spaces', type:'set', colours,lengths,pairs,target,
        question:`Choose every possible signal. Use one working lamp (${colours.join(', ')}) and one pulse setting (${lengths.join(', ')}).`,
        hints:['A sample space is a list of all possible outcomes. Work through one lamp at a time.',
          `Start with Red. Include ${lengths.map(l => 'Red '+l).join(' and ')}. Repeat for the other working lamps.`],
        proof:`${colours.length} colours × ${lengths.length} settings = ${target.length} signals. The complete list is ${target.map(i => pairs[i].join(' ')).join(', ')}.`,
        retry:'Check each working lamp against each available pulse setting. Include every possible pair once.'
      };
    }
    case 'fans': {
      const event = practice ? 'exactly one fan stops' : 'at least one fan stops';
      const valid = practice ? [1,2] : [1,2,3];
      return {
        skill:'Compound events', type:'chance', target:[valid.length,4], valid,
        label:'Chance of a clear path'+(practice ? ' in just one tunnel' : ''),
        question:`Each fan independently has a 50% chance of stopping. Mark the outcomes where ${event}. What is the probability of that event?`,
        hints:['Use the table to pair each state of the left fan with each state of the right fan. All four pairs are equally likely.',
          practice ? 'If both stop, that’s two. You need one fan running and one stopped. The order can go either way.' : '“At least one” includes the case where both stop. Only one outcome leaves no clear tunnel.'],
        proof:`${practice ? 'Only the two mixed pairs count.' : 'Left only, right only and both count.'} That makes ${valid.length} of 4 equally likely outcomes. The probability is ${valid.length}/4 = ${valid.length*25}%.`,
        retry:'Put the number of marked outcomes over the total number of equally likely outcomes in the table.'
      };
    }
    case 'garden': {
      const options = [['Moth','Leaf','Star'],['Round','Square'],practice ? ['Gold','Teal','Rose'] : ['Gold','Teal','Rose','Plum']];
      const inks = options[2].length;
      return {
        skill:'The counting principle', type:'count', options, target:6*inks, label:'Different stamps',
        question:`Each stamp uses one of 3 pictures, one of 2 borders and one of ${inks} inks. How many different stamps can you make?`,
        hints:['Pick a picture. Try every ink with a round border. How many more can you make with a square border?',
          `Each picture works with 2 × ${inks} border and ink pairs. You can repeat those choices for each of the 3 pictures.`],
        proof:`3 × 2 × ${inks} = ${6*inks} stamps. Each of the 3 pictures can have either border, and each picture and border pair comes in ${inks} inks.`,
        retry:'A single picture can be paired with every border and every ink. Multiply the numbers of choices at all three steps.'
      };
    }
  }
}

export function check(id,p,d) {
  const text = d.answer.trim();
  if (id === 'pool' && !d.drops.length) return 'Use “Spray 20 drops” to collect some readings first.';
  if (p.type === 'set') {
    const extra = d.marks.find(i => !p.target.includes(i));
    if (extra !== undefined) return p.pairs[extra].join(' ')+' uses a lamp or pulse that is unavailable. Tap it again to remove it.';
    if (d.marks.length !== p.target.length) return p.retry;
    return '';
  }
  if (p.valid && (d.marks.length !== p.valid.length || p.valid.some(i => !d.marks.includes(i)))) {
    if (d.marks.includes(0)) return 'If both fans run, neither has stopped. Tap that square to clear it.';
    if (p.valid.length === 2 && d.marks.includes(3)) return 'Two stopped fans is more than exactly one. Check that square.';
    return 'Mark all the matching squares in the fan table. '+p.hints[1];
  }
  if (p.type === 'choice') return !text ? 'Choose West, East or Equal.' : text === p.target ? '' : p.retry;
  if (p.type === 'chance') {
    const value = readChance(text);
    if (!value) return 'Enter a fraction, decimal or percentage. For example, one half can be written as 1/2, 0.5 or 50%.';
    const [a,b] = value;
    if (!b) return 'A fraction needs a denominator greater than zero. Count all the outcomes.';
    if (a > b) return 'A probability can’t be more than 1, or 100%. Include the % sign for a percentage.';
    const [n,total] = p.target;
    if (a*total === b*n) return '';
    if (a*total === b*(total-n)) return 'That’s the chance of the opposite event. Subtract it from 1 or count the matching outcomes.';
    return p.retry;
  }
  if (p.type === 'percent') {
    if (!/^\d{1,3}\s*%?$/.test(text)) return 'Enter a whole percentage from 0 to 100.';
    const total = parseInt(text,10)+p.orchid+p.iris;
    return total === 100 ? '' : `That makes ${total}% altogether. `+p.retry;
  }
  if (!/^\d+$/.test(text)) return 'Enter a whole number.';
  if (p.bulbs && +text > p.bulbs) return `There are only ${p.bulbs} lamps. What fraction of them will light up on average?`;
  return +text === p.target ? '' : p.retry;
}
