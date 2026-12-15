const assert=require('node:assert/strict');
const L=require('../shadowing/library');
const rss=require('../shadowing/voa.json');
assert.equal(new Set(L.scripts.map(v=>v.id)).size,L.scripts.length);
assert.equal(L.modes.length,6);
for(const n of L.minutes)assert.equal(L.plan(n).reduce((t,v)=>t+v.seconds,0),n*60);
assert.deepEqual(L.plan(30).map(s=>s.seconds),[300,300,600,300,300]);
for(const level of Object.keys(L.levels)){
  const group=L.scripts.filter(i=>i.level===level);
  assert(group.length>=3);
  for(const lesson of group){
    assert(lesson.lines.length>3&&lesson.prompt&&lesson.pairs.every(([en,ru])=>en&&ru));
  }
  const date='2026-12-15',first=L.choose(group,{},date);
  assert.notEqual(first,L.choose(group,{take:{item:first.id,day:date}},date));
}
for(const goal of L.goals)assert(L.scripts.some(v=>v.goals.includes(goal)));
for(const i of rss){
  assert(L.episode(i));
  assert(!L.episode({...i,url:'https://example.com/file.mp3'}));
  assert(!L.episode({...i,id:'"><iframe>'}));
}
assert.deepEqual(L.subtitles('WEBVTT\n\n00:01.000 --> 00:02.100\nOne\n\n2\n00:00:02,100 --> 00:00:03,500\n<i>Two</i>'),[
  {a:1,b:2.1,line:'One'},{a:2.1,b:3.5,line:'Two'}
]);
assert.deepEqual(L.subtitles('00:00:03.000 --> 00:00:02.000\nBad'),[]);
console.log('Shadowing plans, levels, goals, daily selection, RSS sources and SRT / WebVTT passed.');
