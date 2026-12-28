import { reader } from '../shared/reader.js';
import { $, icon } from '../shared/stage.js';
import { cue } from '../shared/audio.js';
import { encounters } from './story.js';

// Where the calf's markings light up in each still, in percentages.
const lights = {
  calf:[61,43], hello:[73,41], 'pier-done':[88,78], bell:[22,30],
  'post-done':[9,29], kelp:[25,43], ribbon:[32,46], 'gate-open':[57,44],
  reef:[57,46], 'reef-done':[56,39], trench:[81,19], 'trench-done':[63,31], crossing:[22,42],
  farewell:[23,53]
};
const words = {s:'short', l:'long'};
const describe = pair => words[pair[0]]+' then '+words[pair[1]];
const duration = beat => beat==='s' ? 400 : 760;
const back = '<button class="wide secondary" data-do="close">Back to site</button>';

export function radioLine(r,done,whale){
  if(done){
    if(r.id==='pier' && whale.hello) return 'Look at those two lights racing ahead of us. She’s showing us the way to the dive bell.';
    if(r.id==='kelp' && whale.ribbon===0) return 'She’s following that ribbon on your lamp. Even in the dark, she’ll be able to find you.';
    if(r.id==='kelp' && whale.ribbon===1) return 'She’s carrying the ribbon for her mum. I’ve never seen a whale swim so carefully.';
    return r.result;
  }
  if(r.id==='bell' && whale.hello) return 'There’s your hello, '+describe(whale.hello)+'! She’s copying us. Let’s get level before she starts tipping too.';
  if(r.id==='gate' && whale.ribbon===0) return 'She’s tucked in behind the kelp on your lamp. Let’s warm the gate slowly so the ice doesn’t crack.';
  if(r.id==='gate' && whale.ribbon===1) return 'She’s still balancing that ribbon on her nose! Warm the gate slowly. A big crack might startle her.';
  if(r.id==='reef' && whale.reef===0) return 'There! The one in the middle knows your hello. Let’s turn the mirrors so she can see the way out.';
  if(r.id==='reef' && whale.hello) return 'She’s in every mirror! Tap the calf and send your hello. Only one will answer. Then we’ll light the way.';
  return r.line;
}

function picture(name,pair=''){
  const [x,y]=lights[name];
  // Each recording has a 200 ms pause between its two calls.
  const pulses=Array.from(pair,(beat,i)=>
    `<i style="--duration:${duration(beat)}ms;--delay:${i?duration(pair[0])+200:0}ms"></i>`).join('');
  return `<div class="whaleView" style="--x:${x}%;--y:${y}%">
    <img src="./art/${name}.webp" alt="" draggable="false">${pulses}</div>`;
}

function signal(label,pair){
  const beats=[0,1].map(i=>`<span>${pair[i]?'<i class="beat '+pair[i]+'"></i>'+words[pair[i]]:'<i class="emptyBeat"></i>'}</span>`);
  return `<div class="signal"><small>${label}</small>${beats.join('')}</div>`;
}

export function visitCalf(id,whale,modal,save){
  const scene=encounters[id];
  function show(title,image,text,actions,pair='',instruction=''){
    modal(title,`<div class="visit">${picture(image,pair)}
      <div class="exchange"><p>${text}</p>${actions}</div></div>`, text, instruction);
    $('#sheetTitle').focus({preventScroll:true});
    if(pair) cue('call-'+pair);
  }
  function answer(index){
    const [,text,image=scene.image,reply=whale.hello]=scene.choices[index];
    whale[id]=index;
    save();
    show(scene.title,image,text,signal('Her reply',reply)+
      `<button class="wide primary" data-do="close">Back to site${icon('arrow')}</button>`+
      '<button class="wide secondary" data-repeat>Play again</button>',reply);
    $('[data-repeat]').onclick=play;
  }
  function flash(target){
    const first=!target;
    const prompt=first?'She’s watching your lamp. Pick any two flashes to make a hello just for the two of you.':scene.prompt;
    const controls=(target?signal(id==='post'?'Family call':'Our hello',target):'')+
      '<div class="myLight" role="status">'+signal('Your lamp','')+'</div>'+
      '<div class="responses"><button data-beat="s"><i class="beat s"></i>Short flash</button>'+
      '<button data-beat="l"><i class="beat l"></i>Long flash</button></div>';
    show(first?'A hello of your own':scene.title,first && id!=='kelp'?'calf':scene.image,prompt,controls,'',
      first ? 'Choose a short or long flash.' : 'Send ' + describe(target) + '.');
    let pair='';
    for(const button of document.querySelectorAll('#content [data-beat]')){
      button.onclick=()=>{
        pair+=button.dataset.beat;
        if(pair.length===1){
          cue('inspect');
          $('.myLight').innerHTML=signal('One more',pair);
          const lamp=document.createElement('b');
          lamp.style.setProperty('--duration',duration(pair)+'ms');
          $('.whaleView').replaceChildren($('.whaleView img'),lamp);
        }else if(first){
          whale.hello=pair;
          save();
          const image=id==='kelp'?'kelp':id==='pier'||id==='bell'?'hello':'calf';
          const text='She copies both flashes, right down to the last little glimmer. Now she’ll know it’s you.';
          show('She answered!',image,text,signal('Our hello',pair)+
            `<button class="wide primary" data-continue>${id==='ribbon'?'See her gift':'Play with the calf'}${icon('arrow')}</button>`+back,pair);
          $('[data-continue]').onclick=play;
        }else if(pair===target){
          answer(0);
        }else{
          cue('inspect');
          $('.myLight').innerHTML='<p>Try again. Send '+describe(target)+'.</p>';
          reader.feedback($('.myLight p').textContent);
          pair='';
        }
      };
    }
  }
  function play(){
    if(!whale.hello) return flash();
    if(scene.pattern) return flash(scene.pattern==='hello'?whale.hello:scene.pattern);
    const options=scene.choices.map(([label],i)=>`<button data-choice="${i}">${label}</button>`).join('');
    show(scene.title,scene.image,scene.prompt,signal('Our hello',whale.hello)+`<div class="responses">${options}</div>`,'',
      scene.choices.map(([label])=>label).join(', or ')+'?');
    for(const button of document.querySelectorAll('#content [data-choice]')){
      button.onclick=()=>answer(Number(button.dataset.choice));
    }
  }
  play();
}

export function lastWave(whale){
  return whale.hello
    ? 'She lifts a fin and the stars on her cheek flash, '+describe(whale.hello)+'. She remembered your hello. You flash it back and she dives after her mum.'
    : 'She lifts a fin. One short flash and one long one. You send her family’s call back to her, and she dives after her mum.';
}
export function farewell(whale){
  const pair=whale.hello||'sl';
  return picture('farewell',pair)+signal('One last call',pair)+'<p>'+lastWave(whale)+'</p>';
}
export function memories(whale){
  if(!whale.hello && !whale.goodbye) return '';
  const pages=Object.entries(encounters).filter(([id])=>whale[id]!==undefined).map(([id,scene])=>{
    const [action,text]=scene.choices[whale[id]];
    return `<article><small>${scene.title} · ${action}</small><p>${text}</p></article>`;
  });
  if(whale.goodbye) pages.push('<article><small>One last call</small><p>'+lastWave(whale)+'</p></article>');
  return `<article class="whaleNotes"><strong>My glass whale</strong>
    ${whale.hello?signal('Our hello',whale.hello):''}
    ${pages.length?'<details><summary>Our moments together</summary>'+pages.join('')+'</details>':''}</article>`;
}
