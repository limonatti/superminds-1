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
const videos=require('../shadowing/videos');
const phones=require('../shadowing/voice/phones');
const fs=require('node:fs');
assert.equal(new Set(videos.map(v=>v.id)).size,videos.length);
assert(videos.filter(v=>v.speakers?.length).length>=30);
assert(videos.filter(v=>v.kind==='youtube').length>=40);
assert(videos.some(v=>v.kind==='voice'&&v.accent==='Cockney'));
assert(videos.some(v=>v.kind==='lesson'&&v.speakers?.length));
assert(videos.some(v=>v.kind==='voice'&&v.show==='The Life Scientific'));
assert(L.matchesAccent({accent:'Scotland'},'GB')&&L.matchesAccent({accent:'Cockney'},'GB'));
assert(!L.matchesAccent({accent:'IE'},'GB'));
assert.equal(L.language('Cockney'),'en-GB');
for(const v of videos){
  assert(v.prompt&&v.pairs.length&&L.levels[v.level]&&L.accents[v.accent]);
  if(v.yt){
    assert.match(v.yt,/^[a-zA-Z0-9_-]{11}$/);
    assert.equal(v.link,'https://www.youtube.com/watch?v='+v.yt);
  }else{
    const cues=L.subtitles(fs.readFileSync(v.captions,'utf8'));
    assert(cues.length>=(v.licence?4:5)&&cues.every(c=>c.b<=v.seconds),v.id);
    assert(fs.existsSync(v.url));
    if(v.kind==='lesson')assert(fs.existsSync(v.poster));
    if(v.kind==='voice')assert.equal(v.wave.length,64);
    if(v.licence){
      assert.equal(cues[0].a,0);
      assert.equal(cues.at(-1).b,v.seconds);
      assert(cues.every((c,n)=>!n||cues[n-1].b===c.a));
      assert(v.tip&&v.credit);
      assert.match(v.link,v.licence==='VOA'?/^https:\/\/learningenglish\.voanews\.com\/a\//:/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  }
}
const known=new Map(fs.readFileSync('shadowing/voice/cmudict.dict','utf8').trim().split('\n')
  .map(row=>[row.split(' ')[0].split('(')[0],['']]));
for(const level of Object.keys(L.levels)){
  assert(videos.find(i=>i.level===level).captions,'captioned start for '+level);
}
for(const i of videos.concat(L.scripts)){
  const lines=i.captions?L.subtitles(fs.readFileSync(i.captions,'utf8')).map(c=>c.line):i.lines;
  for(const line of lines)assert(phones.reference(line,known),'missing dictionary word in '+i.id+' / '+line);
}
const room=videos.find(i=>i.id==='ideas-room');
const wordsIn=file=>L.subtitles(fs.readFileSync(file,'utf8')).map(c=>c.line).join(' ');
assert.equal(wordsIn(room.captions),wordsIn('focus-4-active-teach/resources/review-1-1-1-4/video-captions.vtt'));
assert(L.subtitles(fs.readFileSync(room.captions,'utf8')).every(c=>c.b-c.a<=5));
const dict=new Map([['think',['TH IH1 NG K']],['it',['IH1 T']],['read',['R IY1 D','R EH1 D']]]);
const sounds=s=>s.split(' ').map((name,i)=>({name,t:i*.1,end:i*.1+.04,p:.96}));
const samples=new Float32Array(16000).fill(.4);
const target=phones.reference('Think it.',dict);
assert.equal(phones.compare(target,sounds('S IH NG K IH T'),samples).sounds[0].expected,'TH');
assert.equal(phones.compare(target,sounds('S'),samples),null);
const spike=sounds('S IH NG K IH T');spike[0].end=spike[0].t;
assert.deepEqual(phones.compare(target,spike,samples).sounds,[]);
const weak=sounds('S IH NG K IH T');weak[0].p=.3;
assert.deepEqual(phones.compare(target,weak,samples).sounds,[]);
assert.deepEqual(phones.compare(phones.reference('Read',dict),sounds('R EH D'),samples).sounds,[]);
assert.equal(phones.reference('Unknown name',dict),null);
assert.equal(phones.normalize(new Float32Array(100)),null);
const frames=new Float32Array(43*5).fill(-10);
[31,31,40,16,40].forEach((token,i)=>frames[i*43+token]=4);
assert.deepEqual(phones.decode(frames,43).map(v=>v.name),['TH','IH']);
console.log('Video catalogue, timed text, CTC decoding, phoneme substitution and uncertainty checks passed.');
