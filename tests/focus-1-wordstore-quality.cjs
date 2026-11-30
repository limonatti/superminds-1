const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../focus-1-active-teach');
const data=f=>JSON.parse(fs.readFileSync(path.join(base,f),'utf8').split('=').slice(1).join('=').trim().replace(/;$/,''));
const D=data('assets/course.js'),S=data('assets/exercise-sources.js'),M=require(path.join(base,'assets/marking.js'));
const E=Object.fromEntries(D.pages.flatMap(p=>p.exercises).map(e=>[e.id,e]));
// Independently transcribed from SB29/SB37 and teacher red answers, Focus 1 Second Edition (2020).
// These are sentence completions using vocabulary, not the Word Store categorisation/word web.
const cases=[
 ['sb-29-7',['2','3','4','5','6','7'],['delicious','traditional','spicy','grilled','fresh','local'],'bank','c76fc820118e','assets/pages/ws-9.jpg'],
 ['sb-37-8',['2','3','4','5','6','7','8'],['waiter','hairdresser','mechanic','journalist','receptionist','accountant','teacher'],'bank','0a072dd78288','assets/pages/ws-11.jpg'],
 ['sb-37-12',['2','3','4','5','6a','6b'],['with','in','with','from','on','in'],'choice','306a74f62473','assets/pages/ws-11.jpg']
];
for(const [id,labels,answers,kind,oldVersion,source] of cases){
 const e=E[id];assert.equal(e.wordStore,null);assert.deepEqual(e.answerSpec.map(f=>f.label),labels);
 assert.equal(e.activity.kind,kind);assert.equal(e.activity.fields.length,labels.length);
 assert.deepEqual(e.tracks,[],'Do not attach the preceding exercise’s recording');
 assert(S[id].sources.some(s=>s.image===source),'Retain referenced vocabulary context');
 assert(S[id].sources.some(s=>s.context&&s.image===`assets/pages/sb-${id.split('-')[1]}.jpg`));
 answers.forEach((v,i)=>{const f=e.answerSpec[i];assert(M.checkField(v,f));assert(M.checkField(' '+v.toUpperCase()+' ',f));assert(!M.checkField('',f));assert(!M.checkField('wrong',f));assert(e.activity.fields[i].prompt.includes('___'));});
 assert.notEqual(e.answerVersion,oldVersion);
 const old={answerVersion:oldVersion,values:['old answer'],score:{correct:1,total:1},fieldLabels:['old field'],reflection:'My own notes'};
 const copy=JSON.parse(JSON.stringify(old)),restored=M.saved(e,old);
 assert.deepEqual(old,copy,'Restoring must not mutate previous learner data');
 assert.deepEqual(restored.values,[]);
 assert.deepEqual(restored.previous[0].values,copy.values);assert.equal(restored.previous[0].reflection,copy.reflection);
 const current={answerVersion:e.answerVersion,values:answers,reflection:'My own notes'};
 assert.deepEqual(M.saved(e,current).values,answers);
}
assert.deepEqual(E['sb-29-7'].activity.bank,['delicious','fresh','grilled','local','spicy','traditional','vegetarian']);
assert(E['sb-37-8'].activity.bank.includes('builder')&&E['sb-37-8'].activity.bank.includes('nurse'),'Bank retains printed examples and distractors');
assert(M.checkField('waitress',E['sb-37-8'].answerSpec[0]),'Explicit alternative in Word Store3A note');
assert.equal(E['sb-37-12'].marking.mode,'mixed');
for(const f of E['sb-37-12'].activity.fields)assert.deepEqual(f.options.map(o=>o.value),['for','from','in','on','with']);
console.log('PASS: three exact source fixtures; 19 real gaps, examples excluded, vocabulary context, choices, valid variants, blank/wrong/correct answers and old-version preservation.');
