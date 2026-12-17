// node tests/shadowing-speechsuper.cjs — no browser, network or recordings.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../shadowing/coach.js'),'utf8');
const words=[{word:'We',score:90},{word:'think',score:55,phones:[{phone:'TH',score:17},{phone:'IH1',score:80}]}];
const review={score:65,words,completeness:99,rhythm:87,fluency:76};
const samples=Float32Array.from({length:16000},(_,i)=>.12*Math.sin(i*.17));

// A small fixture exercising the actual attach/submit path. Only the selectors
// used by the form need nodes. The worker, microphone and remote API are fakes.
class Node extends EventTarget {
  isConnected=true;
  nodes=new Map();
  children=[];
  querySelector(s){
    if(!this.nodes.has(s))this.nodes.set(s,new Node());
    return this.nodes.get(s);
  }
  append(...items){this.children.push(...items)}
  after(el){this.next=el}
  contains(el){return this.children.includes(el)}
  replaceChildren(){this.children=[]}
}
function fixture({status={enabled:true,pilot:true,remaining:4},result=review,track={},channels=[samples],rate=16000}={}){
  const root=new Node(),window=new EventTarget(),calls=[],shown=[],local=[];
  if(status!==false)window.SM={async pronunciationCheck(payload,signal){
    calls.push({...payload,signal});
    const response=payload.action==='status'?status:result;
    if(response instanceof Error)throw response;
    return response;
  }};
  const document={addEventListener(){},createElement(){return new Node()}};
  const ShadowReview={stop(){},remove(){},show(box,rows,en,player,options){shown.push({rows,en,options})}};
  class Worker {
    postMessage({id,text}){
      local.push(text);
      queueMicrotask(()=>this.onmessage({data:{id,result:{sounds:[],stress:[],matched:[]}}}));
    }
  }
  class OfflineAudioContext {
    constructor(_,frames,sampleRate){assert.equal(sampleRate,16000)}
    async decodeAudioData(){
      return {sampleRate:rate,numberOfChannels:channels.length,getChannelData:i=>channels[i]};
    }
  }
  const VL={async analyse(){return {rawDur:1,dur:.95,voiced:.7,pitch:[],...track}}};
  vm.runInNewContext(source,{window,document,ShadowReview,Worker,OfflineAudioContext,VL,Event,
    AbortController,setTimeout:()=>{},clearTimeout:()=>{}});
  const attach=async(text='We think.',blob=new Blob(['test']))=>{
    window.ShadowCoach.attach(root,blob,text);
    await new Promise(resolve=>setImmediate(resolve));
    const form=root.children[0],info=form.querySelector('small'),provider=info.next;
    return {form,info,provider,consent:provider?.querySelector('input'),blob,
      submit:()=>form.onsubmit({preventDefault(){}})};
  };
  return {attach,calls,shown,local,assess:()=>calls.filter(c=>c.action==='assess')};
}

(async()=>{
  for(const status of [false,null,{enabled:1},{enabled:false},new Error('offline')]){
    const f=fixture({status}),ui=await f.attach();
    assert.equal(ui.provider,undefined);
    await ui.submit();
    assert.equal(f.local.length,1);
    assert.equal(f.assess().length,0);
  }
  const f=fixture({channels:[samples,new Float32Array(samples.length)]});
  const ui=await f.attach();
  assert.equal(ui.consent.checked,false);
  assert.match(ui.provider.innerHTML,/https:\/\/www\.speechsuper\.com\/privacy\.html/);
  assert.match(ui.provider.innerHTML,/value="uk" checked/);
  assert.match(ui.provider.querySelector('label span').textContent,/запись и текст/);
  assert.match(ui.provider.querySelector(':scope > div > span').textContent,/4/);
  assert.deepEqual(Object.keys(f.calls[0]).sort(),['action','signal']);
  await ui.submit();
  assert.equal(f.assess().length,0);
  assert.equal(f.local.length,1);
  ui.consent.checked=true;
  await Promise.all([ui.submit(),ui.submit()]);
  const [call]=f.assess();
  assert.equal(call.dialect,'uk');
  assert.equal(call.consent,true);
  assert.equal(call.text,'We think.');
  assert(call.signal instanceof AbortSignal);
  assert(call.samples instanceof Float32Array);
  assert.equal(call.samples[3],samples[3]/2);
  assert.equal(f.local.length,1);
  const {rows,options}=f.shown.at(-1);
  assert.equal(options.text,call.text);
  assert.equal(rows[0].clip,'TH');
  assert.equal(rows[0].group,'we think');
  assert.equal(rows[0].index,1);
  assert.match(rows[0].line,/θ.*17\/100/);
  assert.doesNotMatch(rows[0].line,/распознать|послышалось|вместо/);
  assert(!rows.some(r=>r.kind==='plus'));
  assert.match(rows[1].line,/UK 65.*76.*87.*99/);
  assert.match(rows[2].line,/90.*55/);
  const lang=ui.form.querySelector('select');
  lang.value='en';lang.onchange();
  assert.equal(f.shown.at(-1).en,true);
  await ui.submit();
  await (await f.attach('We think.',ui.blob)).submit();
  assert.equal(f.assess().length,1);
  assert.equal((await f.attach()).consent.checked,false);

  for(const config of [
    {text:'One'},{text:'One число'},{text:'1 two'},{text:'it '.repeat(37)},{text:'a '.repeat(2)+'a'.repeat(180)},
    {track:{voiced:.01}},{track:{rawDur:12.01}},{track:{rawDur:.3}},{rate:44100},
    {channels:[new Float32Array(16000)]},{channels:[samples.map((v,i)=>i?v:NaN)]}
  ]){
    const app=fixture(config),take=await app.attach(config.text);
    take.consent.checked=true;
    await take.submit();
    assert.equal(app.assess().length,0);
    assert.equal(app.local.length,0);
    assert.equal(app.shown[0].rows[0].kind,'retry');
  }
  for(const result of [null,new Error('offline'),{score:101,words}]){
    const app=fixture({result}),take=await app.attach();
    take.consent.checked=true;
    await take.submit();
    await take.submit();
    assert.equal(app.assess().length,1);
    assert.equal(app.local.length,1);
    assert.match(take.info.textContent,/SpeechSuper недоступен/);
  }
  const repeated={word:'think',score:20,phones:[{phone:'/θ/',score:0,heard:'s'}]};
  const us=fixture({result:{...review,words:[words[1],repeated]}});
  const take=await us.attach('Think, think!');
  take.consent.checked=true;
  take.provider.querySelector('[value=us]').checked=true;
  await take.submit();
  assert.equal(us.assess()[0].dialect,'us');
  assert.equal(us.local.length,0);
  assert.equal(us.shown[0].rows[0].index,1);
  assert.match(us.shown[0].rows[0].line,/θ.*0\/100.*\/s\//);
  const partial=fixture({result:{...review,completeness:50,words:[repeated]}});
  const ambiguous=await partial.attach('Think, think!');
  ambiguous.consent.checked=true;
  await ambiguous.submit();
  assert.equal(partial.shown[0].rows[0].kind,'practice');
  assert.match(partial.shown[0].rows[1].line,/50\/100/);
  assert.equal(partial.local.length,0);
  const indexed=fixture({result:{...review,completeness:50,words:[{...repeated,index:1}]}});
  const gap=await indexed.attach('Think, think!');
  gap.consent.checked=true;
  await gap.submit();
  assert.equal(indexed.shown[0].rows[0].index,0);
  assert.match(indexed.shown[0].rows[0].line,/не различил/);
  const high=fixture({result:{score:97,completeness:100,words:[
    {word:'We',index:0,score:97},{word:'think',index:1,score:100,phones:[{phone:'TH',score:97}]}]}});
  const done=await high.attach();
  done.consent.checked=true;
  await done.submit();
  assert.equal(high.shown[0].rows[0].kind,'plus');
  assert.match(high.shown[0].rows[0].line,/think.*100.*дальше/);
  assert.doesNotMatch(high.shown[0].rows[0].line,/повтори|потренируй/i);
  console.log('SpeechSuper opt-in, audio gates, dialect, word and phone feedback, replay and local fallback passed.');
})().catch(error=>{console.error(error);process.exitCode=1});
