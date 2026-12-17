/* HuBERT CTC labels in the order of the source model's vocab.json.
   Keep variant pronunciations and avoid grading reductions or uncertain matches. */
(function(root){
'use strict';
const labels='AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ');
// Exclude button-handling silence from the phone model. Keep 100 ms of
// context on both sides for fricatives. Replay still uses the original clock.
function speechWindow(samples){
  const hop=160,pad=10;
  const power=new Float32Array(Math.ceil(samples.length/hop));
  for(let i=0;i<samples.length;i++)power[Math.floor(i/hop)]+=samples[i]*samples[i];
  const floor=Math.max(.0015**2*hop,Math.max(...power)*.025**2);
  const first=power.findIndex(p=>p>=floor);
  if(first<0)return {samples,offset:0};
  let last=power.length-1;
  while(last>first&&power[last]<floor)last--;
  const start=Math.max(0,first-pad)*hop;
  const end=Math.min((last+1+pad)*hop,samples.length);
  if(end-start<4800)return {samples,offset:0};
  return {samples:samples.subarray(start,end),offset:start/16000};
}
function normalize(samples){
  const mean=samples.reduce((a,b)=>a+b,0)/samples.length;
  const sd=Math.sqrt(samples.reduce((a,b)=>a+(b-mean)**2,0)/samples.length);
  return sd>.003?samples.map(s=>(s-mean)/sd):null;
}
function decode(data,width){
  const heard=[];
  let prev=-1;
  for(let offset=0;offset<data.length;offset+=width){
    const row=data.subarray(offset,offset+width);
    const max=Math.max(...row),id=row.indexOf(max);
    if(labels[id]){
      const p=1/row.reduce((s,v)=>s+Math.exp(v-max),0),t=(offset/width)*.02+.0125;
      if(prev===id){
        const last=heard[heard.length-1];
        last.end=t;last.p=Math.max(p,last.p);
      }else heard.push({name:labels[id],t,end:t,p});
    }
    prev=id;
  }
  return heard;
}
// Small supplement for compounds in the recordings. Multiple variants suppress
// substitution warnings when the speaker uses a different vowel in "jaw".
const extra=new Map([['jawlines',['JH AO1 L AY2 N Z','JH AA1 L AY2 N Z']],['seascape',['S IY1 S K EY2 P']]]);
function reference(text,dict,missing=[]){
  text=text.replace(/\bcafé(?![a-z])/gi,'cafe').replace(/[’‘]/g,"'");
  if(/[^a-zA-Z'\s.,!?:;…"“”()–—-]/.test(text))return null;
  const tokens=Array.from(text.toLowerCase().matchAll(/[a-z]+(?:'[a-z]+)*/g));
  if(!tokens.length||tokens.length>36)return null;
  const pronunciations=word=>dict.get(word)||extra.get(word)||(word==='artefact'?dict.get('artifact'):null);
  let end=0;
  const target=tokens.map(token=>{
    const word=token[0],variants=pronunciations(word);
    const pauseBefore=/[\r\n.,!?:;…()–—]/.test(text.slice(end,token.index));
    end=token.index+word.length;
    if(!variants&&!missing.includes(word))missing.push(word);
    return {word,pauseBefore,variants:variants?.map(s=>s.split(' '))};
  });
  // Dropping an unknown token would move all following word boundaries.
  return missing.length?null:target;
}
// Practice cues describe the target. Use only features common to every
// dictionary pronunciation, independently of what the recogniser heard.
function practiceWords(target){
  return target.map(({word,pauseBefore,variants},index)=>{
    const strong=variants.map(v=>new Set(v.filter(p=>!p.endsWith('0')).map(p=>p.replace(/\d$/,''))));
    const endings=variants.map(v=>v.at(-1).replace(/\d$/,''));
    return {word,index,pauseBefore,
      sounds:[...strong[0]].filter(p=>strong.every(set=>set.has(p))),
      vowelStart:variants.every(v=>/\d$/.test(v[0])),
      last:endings.every(p=>p===endings[0])?endings[0]:null};
  });
}
// Dynamic programming across the pronunciation variants of one word at a time.
function align(target,heard){
  let row=[{cost:0}];
  for(let i=1;i<=heard.length;i++)row.push({cost:i,prev:row[i-1]});
  for(const [index,word] of target.entries()){
    const paths=word.variants.map(variant=>{
      let last=row;
      for(const token of variant){
        const name=token.replace(/\d/,'');
        const step={index,name,stress:token.match(/\d/)?.[0]};
        const next=[{...step,cost:last[0].cost+1,prev:last[0]}];
        for(let j=1;j<=heard.length;j++){
          const sound=heard[j-1];
          const best={...step,sound,cost:last[j-1].cost+Number(sound.name!==name),prev:last[j-1]};
          if(next[j-1].cost+1<best.cost)next.push({cost:next[j-1].cost+1,prev:next[j-1]});
          else if(last[j].cost+1<best.cost)next.push({...step,cost:last[j].cost+1,prev:last[j]});
          else next.push(best);
        }
        last=next;
      }
      return last;
    });
    row=paths.reduce((a,b)=>a.map((step,i)=>step.cost<=b[i].cost?step:b[i]));
  }
  const path=row[heard.length],steps=[];
  for(let step=path;step.prev;step=step.prev)if(step.name)steps.unshift(step);
  return {steps,cost:path.cost};
}
function energy(samples,sound){
  const center=Math.round((sound.t+sound.end)*8000);
  const part=samples.subarray(Math.max(0,center-480),center+480);
  return Math.sqrt(part.reduce((n,y)=>n+y*y,0)/part.length);
}
function compare(target,heard,samples,referenceHeard){
  const {steps,cost}=align(target,heard);
  if(!heard.length||cost>steps.length*.32||steps.filter(x=>x.sound?.p>.6).length<steps.length*.65)return null;
  // A deletion, an extra phone, or a patch of uncertain speech makes a local
  // dictionary match ambiguous. In particular, alignment skips insertions.
  const reference=referenceHeard?align(target,referenceHeard):null;
  const reliable=(parts,sequence,min,path)=>{
    if(parts.some(s=>!s.sound||s.sound.p<min))return false;
    const start=sequence.indexOf(parts[0].sound),end=start+parts.length;
    if(parts.some((s,n)=>sequence[start+n]!==s.sound))return false;
    // An unassigned sound at a word boundary affects both neighbours.
    const first=path.indexOf(parts[0]),after=first+parts.length;
    if(first===0?start!==0:!start||path[first-1].sound!==sequence[start-1])return false;
    if(after===path.length?end!==sequence.length:end===sequence.length||path[after].sound!==sequence[end])return false;
    return true;
  };
  const sounds=[],stress=[],matched=[];
  for(const [i,word] of target.entries()){
    const parts=steps.filter(x=>x.index===i);
    const mismatch=parts.filter(x=>x.sound?.name!==x.name);
    if(!parts.length||!reliable(parts,heard,.88,steps))continue;
    if(!mismatch.length&&parts.length>=2&&parts.every(s=>s.sound.p>=.95))matched.push(word.word);
    if(mismatch.length===1&&parts.length>=3&&word.variants.length===1){
      const s=mismatch[0];
      // Single-frame spikes gave false alerts on /s/ and /θ/ in short takes.
      // Require the actual licensed speaker to support a proposed contrast
      // when a reference exists, even if their accent differs from the lexicon.
      const original=reference?.steps.filter(x=>x.index===i);
      const verified=!reference||(reference.cost<=reference.steps.length*.32&&original.length===parts.length&&
        reliable(original,referenceHeard,.80,reference.steps)&&original.every((x,n)=>x.sound.name===parts[n].name));
      if(verified&&s.sound.p>=.95&&s.sound.end-s.sound.t>=.019&&s.stress!=='0'){
        sounds.push({word:word.word,index:i,expected:s.name,heard:s.sound.name,at:s.sound.t,
          from:Math.max(0,parts[0].sound.t-.12),to:parts.at(-1).sound.end+.16,verified:!!reference});
      }
    }
    const vowels=parts.filter(s=>s.stress!=null);
    if(mismatch.length||vowels.length<2||word.variants.length!==1||vowels.some(s=>s.sound.p<.94))continue;
    const primary=vowels.findIndex(s=>s.stress==='1');
    if(primary<0)continue;
    const strengths=vowels.map(s=>energy(samples,s.sound));
    const peak=strengths.indexOf(Math.max(...strengths));
    const prominent=peak!==primary&&strengths[peak]>strengths[primary]*1.65&&vowels[peak].stress==='0'?peak+1:null;
    stress.push({word:word.word,index:i,primary:primary+1,prominent});
  }
  // Praise a repeated word only if every occurrence was unambiguous.
  const consistent=[...new Set(matched)].filter(word=>
    matched.filter(w=>w===word).length===target.filter(t=>t.word===word).length);
  return {sounds,stress,matched:consistent,words:practiceWords(target)};
}
const api={normalize,reference,decode,compare,speechWindow};
if(typeof module!=='undefined')module.exports=api;
else root.ShadowPhones=api;
})(globalThis);
