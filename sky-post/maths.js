export const signs = {
  '<':{label:'Below', test:(x,n)=>x<n, reverse:'>'},
  '≤':{label:'At most', test:(x,n)=>x<=n, reverse:'≥'},
  '>':{label:'Above', test:(x,n)=>x>n, reverse:'<'},
  '≥':{label:'At least', test:(x,n)=>x>=n, reverse:'≤'}
};
export const number = value => String(value).replace('-', '−');
export const closed = sign => sign==='≤' || sign==='≥';
export const lower = sign => sign==='>' || sign==='≥';
export const minimum = r => r.min ?? -1;
export const maximum = r => minimum(r)+10;
export const inRange = (marks,x) => marks.every(({sign,value})=>signs[sign].test(x,value));

export function solution({rule:{a,b,limits}}) {
  return limits.map(([op,limit])=>({
    value:(limit-b)/a,
    sign:a<0 ? signs[op].reverse : op
  })).sort((m,n)=>m.value-n.value);
}

export function draft(room, saved) {
  const marks = room.rule.limits.length===1
    ? [{sign:'<',value:0}]
    : [{sign:'>',value:0},{sign:'≤',value:8}];
  const valid = saved?.marks;
  if (Array.isArray(valid) && valid.length===marks.length && valid.every((m,i)=>
    m && Number.isInteger(m.value) && m.value>=minimum(room) && m.value<=maximum(room) &&
    typeof m.sign==='string' && Object.hasOwn(signs,m.sign) &&
    (valid.length===1 || (lower(m.sign)===(i===0) && valid[0].value<valid[1].value)))) {
    valid.forEach(({value,sign},i)=>{marks[i]={value,sign};});
  }
  return {marks, hint:[1,2].includes(saved?.hint) ? saved.hint : 0};
}

export function notation([first,second], expression='x') {
  return second ? `${number(first.value)} ${signs[first.sign].reverse} ${expression} ${second.sign} ${number(second.value)}`
    : `${expression} ${first.sign} ${number(first.value)}`;
}

export function ruleText({rule:{a,b,limits}}) {
  const term = Math.abs(a)===1 ? 'x' : number(Math.abs(a))+'x';
  const expression = a<0 ? number(b)+' − '+term : b===0 ? term :
    term+(b<0 ? ' − ' : ' + ')+Math.abs(b);
  return notation(limits.map(([sign,value])=>({sign,value})),expression);
}

export function checkValue({rule:{a,b,limits}},x) {
  const y = a*x+b;
  const valid = limits.every(([op,limit])=>signs[op].test(y,limit));
  const input = x<0 ? '('+number(x)+')' : number(x);
  const product = Math.abs(a)===1 ? input : Math.abs(a)+' × '+input;
  const calculation = a<0 ? number(b)+' − '+product : product+(b ? (b>0?' + ':' − ')+Math.abs(b) : '');
  const text = a===1 && b===0 ? 'x = '+number(x) : calculation+' = '+number(y);
  return {valid,text};
}

// A strict endpoint and the next inclusive integer can agree at every whole
// number. Show the player a value between the ticks in that case.
export function report(room,marks) {
  const correct = solution(room);
  const index = marks.findIndex((m,i)=>m.sign!==correct[i].sign || m.value!==correct[i].value);
  if (index<0) return '';
  const target = correct[index], current = marks[index];
  const points = [...correct,...marks].flatMap(m=>[m.value,m.value-0.5,m.value+0.5]);
  const x = points.find(v=>inRange(marks,v)!==checkValue(room,v).valid);
  const {text,valid} = checkValue(room,x);
  const example = text+(valid ? ' works. Your line leaves it out.' : ' fails the rule. Your line includes it.');
  if (lower(target.sign)!==lower(current.sign)) {
    return example+' Shade towards '+(lower(target.sign)?'larger':'smaller')+' numbers.';
  }
  if (current.value!==target.value) {
    const which = marks.length===1 ? 'the dot' : index===0 ? 'the lower dot' : 'the upper dot';
    return example+' Move '+which+' '+(target.value>current.value ? 'right.' : 'left.');
  }
  return example+(closed(target.sign) ? ' Use a solid dot to include the limit.' : ' Use an open dot to leave the limit out.');
}
