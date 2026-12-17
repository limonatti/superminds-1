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
{
  const sample=new Float32Array(32000);
  sample.fill(.08,6400,22400);
  const window=phones.speechWindow(sample);
  assert.equal(window.offset,.30);
  assert.equal(window.samples.length,19200);
  assert.equal(window.samples[1600],sample[6400]);
  assert.equal(phones.speechWindow(new Float32Array(4000)).offset,0);
  const sandbox={window:{}};
  require('node:vm').runInNewContext(fs.readFileSync('shadowing/voice/answers.js','utf8'),sandbox);
  const answers=sandbox.window.ShadowAnswers;
  for(const lang of ['ru','en']){
    for(const clip of 'TH DH W V F S Z CH SH IY IH AE EH UW UH NG R L retry stress quiet pace tone plus long practice'.split(' ')){
      assert.ok(answers[lang+':'+clip],lang+' '+clip);
    }
  }
  for(const [key,item] of Object.entries(answers)){
    assert.ok(item.text.trim());
    if(item.cue){
      assert.equal(item.cue,key);
      assert.deepEqual(Object.keys(item).sort(),['cue','text']);
      continue;
    }
    for(const asset of [item.video,item.audio,item.depth]){
      assert.match(asset,/^\/shadowing\/voice\/answers\/[a-f0-9]+\.(mp4|bin)$/);
      assert.ok(fs.statSync(asset.slice(1)).size>100);
    }
    const grid=require('node:zlib').inflateSync(fs.readFileSync(item.depth.slice(1)));
    assert.equal(grid.length%(41*41),0);
  }
}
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
const accentExample=sounds('S IH NG K IH T');
assert.deepEqual(phones.compare(target,accentExample,samples,accentExample).sounds,[]);
assert.deepEqual(phones.compare(target,accentExample,samples,[]).sounds,[]);
const original=sounds('TH IH NG K IH T');
const suggested=phones.compare(target,accentExample,samples,original).sounds[0];
assert(suggested.verified&&suggested.from===0&&suggested.to>.3);
const uncertain=sounds('TH IH NG K IH T');uncertain[0].p=.90083;
assert(!phones.compare(target,uncertain,samples).matched.includes('think'));
const insertion=sounds('TH IH S NG K IH T');
assert(!phones.compare(target,insertion,samples).matched.includes('think'));
assert.deepEqual(phones.compare(target,sounds('TH IH NG K S IH T'),samples).matched,[]);
const twice=phones.reference('think think',dict);
const mixed=phones.compare(twice,sounds('S IH NG K TH IH NG K'),samples);
assert.equal(mixed.sounds[0].word,'think');
assert.deepEqual(mixed.matched,[]);
assert.deepEqual(phones.compare(twice,sounds('TH IH NG K TH IH NG K'),samples).matched,['think']);
const badContext=sounds('S IH NG K IH T');badContext[1].p=.78;
assert.deepEqual(phones.compare(target,badContext,samples).sounds,[]);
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

const {lessons,guides,prompts}=require('../shadowing/line-notes');
const tracks=require('../shadowing/voa-index');
const crypto=require('node:crypto');
const norm=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\d']+/gu,' ').trim();
for(const [id,prompt] of Object.entries(prompts)){
  assert(!tracks[id]&&prompt.length===3&&prompt.every(s=>s.length>5),id);
}
let lines=0,expressions=0,auto=0;
for(const v of videos){
  if(v.yt){
    assert(guides[v.yt]?.length===3&&guides[v.yt].every(s=>s.length>5),v.title);
    continue;
  }
  const cues=L.subtitles(fs.readFileSync(v.captions,'utf8'));
  assert.equal(lessons[v.id].length,cues.length,v.id);
  for(const [i,cue] of cues.entries()){
    const [focus,translation,tip]=lessons[v.id][i];
    assert(cue.line.toLowerCase().includes(focus.toLowerCase()),v.id+' '+focus);
    assert(translation&&tip.length>20,v.id+' '+cue.line);lines++;
  }
  for(const [en] of v.pairs){
    assert(cues.some(c=>(' '+norm(c.line)+' ').includes(' '+norm(en)+' ')),v.id+' '+en);expressions++;
  }
}
for(const [id,[file,hash,duration]] of Object.entries(tracks)){
  assert.match(id,/^voa-\d+$/);
  const row={id,zone:'3619',title:'Test',seconds:Math.round(duration),url:'https://voa-video-ns.akamaized.net/pangeavideo/'+file};
  const episode=L.episode(row);
  assert.equal(episode.captions,'shadowing/voa-cc/'+id+'.vtt?v='+hash);
  assert.equal(L.episode({...row,url:row.url+'-other.mp4'}).captions,undefined);
  const data=fs.readFileSync(episode.captions.split('?')[0],'utf8');
  assert.equal(crypto.createHash('sha256').update(data).digest('hex').slice(0,10),hash,id);
  const cues=L.subtitles(data);
  assert(cues.length>=4&&cues.every((c,i)=>c.a>=0&&c.b-c.a>=.25&&c.b-c.a<=6.5&&
    c.b<=duration+.02&&(!i||c.a>=cues[i-1].b)),id+' has bad cue bounds');
  assert.equal(cues.length,(data.match(/-->/g)||[]).length,id);
  auto+=cues.length;
}
assert.equal(fs.readdirSync('shadowing/voa-cc').filter(f=>f.endsWith('.vtt')).length,Object.keys(tracks).length);
console.log(lines,'reviewed lines,',expressions,'source vocabulary links,',Object.keys(guides).length,'video guides,',Object.keys(tracks).length,'VOA videos,',auto,'automatic cues validated.');
const timing=require('../shadowing/word-times');
const tutor=require('../shadowing/tutor');
const tutorLessons=videos.filter(v=>v.captions);
let cueCount=0,wordCount=0;
for(const [id,rows] of Object.entries(timing)){
  const file=tutorLessons.find(v=>v.id===id)?.captions||'shadowing/voa-cc/'+id+'.vtt';
  const cues=L.subtitles(fs.readFileSync(file,'utf8'));
  assert.equal(rows.length,cues.length,id);
  for(const [i,c] of cues.entries()){
    const parts=tutor.tokens(c.line),steps=tutor.span(cues,i,rows[i],lessons[id]?.[i]?.[0]);
    assert(parts.length&&steps,id+' '+i);
    assert.equal(rows[i].length,parts.length-1,id+' '+c.line);
    assert(rows[i].every((ms,k)=>ms>(rows[i][k-1]||0)&&ms<1000*(c.b-c.a)),id+' '+i);
    const [word,chunk,sentence]=steps.choices;
    assert(word.text&&chunk.text&&sentence.text&&word.a>=c.a-.001&&word.b<=c.b+.001,id+' '+c.line);
    assert(chunk.a<=word.a&&chunk.b>=word.b&&sentence.a<=chunk.a&&sentence.b>=chunk.b,id+' '+c.line);
    cueCount++;wordCount+=parts.length;
  }
}
assert.equal(Object.keys(timing).length,tutorLessons.length+Object.keys(tracks).length);
assert.deepEqual(phones.compare(target,sounds('TH IH NG K IH T'),samples).matched,['think','it']);
assert.deepEqual(phones.compare(target,sounds('S IH NG K IH T'),samples).matched,['it']);
console.log('Tutor ranges validated for',cueCount,'lines and',wordCount,'words.');
const dialogues=videos.filter(v=>v.turns);
assert.equal(dialogues.length,6);
for(const v of dialogues){
  const captions=L.subtitles(fs.readFileSync(v.captions,'utf8'));
  assert.equal(v.turns.length,captions.length);
  assert(new Set(v.turns).size>=2);
}
const custom=L.dialogue('WEBVTT\n\n00:01.500 --> 00:02.750\n<v Joni>Maybe tomorrow</v>\n\n00:02.750 --> 00:05.000\n[Pat] Yes!',10);
assert.deepEqual(custom,[{a:1.5,b:2.75,speaker:'Joni',line:'Maybe tomorrow'},{a:2.75,b:5,speaker:'Pat',line:'Yes!'}]);
assert.equal(tutor.span(custom,0).choices[2].text,'Maybe tomorrow');
assert.equal(tutor.span(custom,1).choices[2].text,'Yes!');
assert.deepEqual(L.dialogue('0:02 Jo: One\n00:04 Max: Two',8),[{a:2,b:4,speaker:'Jo',line:'One'},{a:4,b:8,speaker:'Max',line:'Two'}]);
assert.deepEqual(L.dialogue('A: Good morning.\nB: Hello!',9),[{speaker:'A',line:'Good morning.'},{speaker:'B',line:'Hello!'}]);
console.log('Verified distinct speaker turns for',dialogues.reduce((n,v)=>n+v.turns.length,0),'lines and private dialogue imports.');
const recording=require('../shadowing/recording');
const silence=new Float32Array(24000);
const soft=Float32Array.from(silence,(_,i)=>.008*Math.sin(i/18));
const loud=Float32Array.from(soft,x=>x*110);
const info=recording.levels(soft,24000);
assert(recording.levels(silence,24000).quiet);
assert.equal(recording.levels(loud,24000).gain,1);
assert(!info.quiet&&info.gain>8&&info.gain<=32&&info.peak*info.gain<1);
const faint=Float32Array.from(soft,x=>x*.25);
faint[255]=.79;
assert.equal(recording.levels(faint,24000).gain,32);
const click=silence.slice();click[255]=.79;
assert(recording.levels(click,24000).quiet);
assert.equal(recording.wave(soft,24000,info.gain).size,48044);
assert.equal(recording.strongest({numberOfChannels:2,getChannelData:c=>c?soft:silence}),soft);
console.log('Quiet, silent and stereo take checks passed.');
