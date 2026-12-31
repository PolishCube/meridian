// Only the recording script changes. The index must keep the reader's exact key.
const units = {mm:'millimetre',cm:'centimetre',km:'kilometre',m:'metre',L:'litre',mL:'millilitre',kg:'kilogram',g:'gram'};
const signs = {'+':'plus','−':'minus','×':'times','÷':'divided by','=':'equals',
  '≠':'does not equal','<':'is less than','>':'is greater than','≤':'is less than or equal to',
  '≥':'is greater than or equal to','≈':'is about','π':'pi','→':'so','%':'percent','²':'squared','³':'cubed'};
const small = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const tens = 'zero ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');

function cardinal(n) {
  if (n < 20) return small[n];
  if (n < 100) return tens[Math.floor(n/10)] + (n%10 ? '-'+small[n%10] : '');
  const [scale,name] = n >= 1000000 ? [1000000,'million'] : n >= 1000 ? [1000,'thousand'] : [100,'hundred'];
  const rest = n%scale;
  return cardinal(Math.floor(n/scale))+' '+name+(rest ? (rest < 100 ? ' and ' : ' ')+cardinal(rest) : '');
}

function number(value) {
  const [whole,decimal] = value.split('.');
  const digits = s => [...s].map(d=>small[d]).join(' ');
  const integer = whole.length > 9 || /^0\d/.test(whole) ? digits(whole) : cardinal(Number(whole));
  return integer+(decimal ? ' point '+digits(decimal) : '');
}

function spoken(text,{circles=false,equation=false}={}) {
  // A, C, d and r have these meanings only in the Sun Kite geometry steps.
  if (circles) text = text.replace(/\b[ACdr]\b/g,s=>({A:'Area',C:'Circumference',d:'diameter',r:'radius'}[s]));
  const words = text
    .replace(/(\b[Aa]n? )?(\d+(?:\.\d+)?π?)\s*(mm|cm|km|mL|m|L|kg|g)([²³]?)(?=[\s.,?!)]|$)/g,
      (_,article,n,unit,power) => (article || '')+n+' '+({'':'','²':'square ','³':'cubic '}[power])+
        units[unit]+(article || Number(n)===1 ? '' : 's'))
    .replace(/(\d)\s*x\s*(?=\d)/g,'$1 times ')
    .replace(/(\d)([xy])\b/g,'$1 times $2')
    .replace(/(\d+)\s*\/\s*(\d+)/g,'$1 over $2')
    .replace(/(?<![a-z])-(?=\d|\s)|(?<=\d)-(?=\d)/gi,' minus ')
    .replace(/(choose|select|flips to|sign to) ([<>≤≥])/gi,(_,verb,sign)=>verb+' “'+signs[sign].slice(3)+'”')
    .replace(/^(Is [^<>≤≥=?]+?)\s*([<>≤≥=])(?=[^?]*\?)/i,(_,question,sign)=>
      question+' '+(sign==='=' ? 'equal to' : signs[sign].slice(3))+' ')
    .replace(/([<>≤≥])([^<>≤≥.!?]+)(?=[<>≤≥])/g,(_,sign,middle)=>sign+middle.trimEnd()+', which ')
    .replace(/[+−×÷=≠<>≤≥≈π→%²³]/g,s=>' '+signs[s]+' ')
    .replace(/\b([xy])\b/g,s=>s.toUpperCase())
    .replace(/\b\d+(?:\.\d+)?\b/g,number)
    .replace(/\s+([.,?!;)])/g,'$1').replace(/\s+/g,' ').trim();
  return equation && !/[.!?]$/.test(words) ? words+'.' : words;
}

module.exports = {spoken};
