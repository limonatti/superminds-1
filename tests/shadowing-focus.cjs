// Run with node tests/shadowing-focus.cjs. No browser, model download or recordings.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const phones=require('../shadowing/voice/phones');
const sandbox={window:{},document:{addEventListener(){}}};
vm.runInNewContext(fs.readFileSync(require.resolve('../shadowing/coach.js'),'utf8'),sandbox);
const {feedback}=sandbox.window.ShadowCoach;

const dict=new Map();
for(const line of fs.readFileSync(require.resolve('../shadowing/voice/cmudict.dict'),'utf8').split('\n')){
  const [token,...parts]=line.split('#')[0].trim().split(/\s+/);
  if(!parts.length)continue;
  const word=token.split('(')[0];
  if(!dict.has(word))dict.set(word,[]);
  dict.get(word).push(parts.join(' '));
}
const samples=new Float32Array(16000*10).fill(.35);
const track={dur:1.6,pitch:[],voiced:1};
function analyse(text,alter=()=>{}){
  const target=phones.reference(text,dict);
  assert(target,text);
  // Synthetic, high-confidence label sequence. Keep the actual dictionary,
  // alignment and feedback paths including repeated words and stress.
  const heard=target.flatMap(w=>w.variants[0]).map((p,i)=>({
    name:p.replace(/\d$/,''),t:.05*i,end:.05*i+.03,p:.99
  }));
  const original=heard.map(p=>({...p}));
  alter(heard);
  const result=phones.compare(target,heard,samples);
  assert(result,text);
  const rows=(turn=0,en=false,changes={})=>feedback({text,track,result,turn,...changes},en);
  return {target,result,rows,heard,original};
}
const repeated=analyse('We think, then we think again.',seq=>{
  seq.filter(token=>token.name==='TH')[1].name='S';
});
const second=repeated.rows()[0];
assert.equal(second.kind,'sound');
assert.equal(second.phoneme,'TH');
assert.equal(second.part.heard,'S');
assert.equal(second.index,4);
assert.equal(second.part.index,4);
assert.equal(second.group,'then we think again');
assert.match(second.line,/think.*\/s\/.*\/θ\//);
assert(!repeated.result.matched.includes('think'));
assert.equal(repeated.rows(0,true)[0].group,second.group);
assert.equal(repeated.rows(0,true)[0].index,4);
const withAccent={accent:'UK'};
assert(!repeated.rows(0,false,withAccent).some(r=>r.kind==='sound'));
const verified=phones.compare(repeated.target,repeated.heard,samples,repeated.original);
assert.equal(repeated.rows(0,false,{accent:'UK',result:verified})[0].kind,'sound');

const variety=analyse('Think it.');
const exercise=Array.from({length:8},(_,i)=>variety.rows(i)[0]);
assert.equal(exercise[0].clip,'TH');
assert(exercise.every(r=>r.kind==='practice'&&!r.part&&!/послышалось/.test(r.line)));
assert(exercise.some(r=>r.clip==='ending'&&r.phoneme==='T'));
assert(exercise.some(r=>r.clip==='rhythm'));
const link=exercise.find(r=>r.clip==='link');
assert.equal(link.group,'think it');
assert.equal(link.phoneme,'K');
assert.match(link.line,/\/k\//);
const pause=analyse('Think, it.');
for(let i=0;i<8;i++){
  const row=pause.rows(i)[0];
  assert.notEqual(row.clip,'link');
  assert(!row.group.includes(' '));
}
const stress=analyse('I like photography.');
const syllable=Array.from({length:8},(_,i)=>stress.rows(i)[0]).find(r=>r.kind==='stress');
assert.equal(syllable.word,'photography');
assert.equal(syllable.index,2);
assert.equal(syllable.primary,2);
assert.match(syllable.line,/2-й/);
const machine=analyse('Yes, use the machine by the stairs.');
const sentence=Array.from({length:10},(_,i)=>machine.rows(i)[0]).find(r=>r.word==='machine');
assert.equal(sentence.group,'use the machine');
const ambiguous=analyse('Read.');
assert(!ambiguous.result.words[0].sounds.some(p=>p==='EH'||p==='IY'));
assert(!ambiguous.rows().some(r=>r.kind==='sound'));

const sample=analyse('I’ll walk to the park with my three friends today.');
assert.equal(sample.result.words[0].word,"i'll");
for(let turn=0;turn<26;turn++){
  const ru=sample.rows(turn)[0],en=sample.rows(turn,true)[0];
  assert.equal(ru.index,en.index);
  assert.equal(ru.clip,en.clip);
  assert.equal(ru.word,sample.target[ru.index].word);
  const tokens=ru.group.toLowerCase().split(' ');
  assert(tokens.length<=5&&tokens.includes(ru.word));
  assert.equal(ru.group,en.group);
  assert(!/undefined/.test(ru.line+en.line));
}
const missing=[];
assert.equal(phones.reference('We think blorpsville blorpsville',dict,missing),null);
assert.deepEqual(missing,['blorpsville']);
const bad=feedback({error:'words',missing},false);
assert.equal(bad[0].kind,'retry');
assert.match(bad[0].line,/blorpsville/);
assert.equal(phones.reference('one '.repeat(37),dict),null);
assert.equal(phones.reference('Room 17',dict),null);
assert.equal(feedback({track,result:null},true)[0].kind,'retry');
assert.equal(feedback({error:'quiet'},false)[0].clip,'quiet');
assert.equal(feedback({error:'long'},true)[0].clip,'long');
// Check the size and focus of the prompt using every curated practice line.
const library=require('../shadowing/library'),videos=require('../shadowing/videos');
const path=require('node:path');
let count=0;
for(const item of [...library.scripts,...videos]){
  const lines=item.captions?library.subtitles(fs.readFileSync(path.join(__dirname,'..',item.captions),'utf8')).map(c=>c.line):item.lines;
  for(const text of lines){
    const {target,rows}=analyse(text);
    count++;
    for(let turn=0;turn<12;turn++){
      const cue=rows(turn)[0];
      assert.equal(cue.word,target[cue.index].word,text);
      const words=cue.group.toLowerCase().split(' ');
      assert(words.length<=5&&words.includes(cue.word),text);
      assert(!cue.line.includes('undefined'),text);
    }
  }
}
assert(count>0);
console.log('Checked practice cues across',count,'curated lines.');
console.log('Shadowing word focus, contrast gates, linked speech, stress, rotation and retry prompts passed.');
