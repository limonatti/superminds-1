/* Every correction can start locally, including a word never seen before. */
(function(root){
'use strict';
let context,current,serial=0;
const priority=['retry','sound','stress','practice','pace','tone','plus','note'];

// Choose one applicable cue per take. Replaying the same answer keeps its wording.
const variants=new Map();
const groups={model:'retry',words:'retry',note:'retry',melody:'rhythm',longer:'pace',
  shorter:'pace',different:'tone',flat:'tone',up:'tone',down:'tone'};
function lookup(lang,row){
  const catalog=root.ShadowAnswers||{};
  const key=lang+':'+row.clip;
  const word=row.part?.word?.toLowerCase();
  const exact=word&&catalog[key+':'+word+':'+row.part.heard];
  const choices=[catalog[key],catalog[key+':2'],catalog[key+':3'],catalog[key+':4']].filter(Boolean);
  if(exact)choices.unshift(exact);
  if(!choices.length)choices.push(catalog[lang+':'+(groups[row.clip]||row.kind)]);
  const id=exact?key+':'+word:key;
  const i=variants.get(id)||0;
  if(choices.length>1)variants.set(id,(i+1)%choices.length);
  const reply=choices[i%choices.length];
  const fallback=reply?.cue?choices.find(item=>item&&!item.cue):reply;
  return {reply,exact:!!exact&&reply===exact,fallback};
}
function exampleTarget(row,text){
  if(!text||!['practice','stress','sound','plus'].includes(row.kind)||!row.word||!row.group)return;
  const word=row.word.toLowerCase(),group=row.group.toLowerCase();
  const tokens=text.toLowerCase().replace(/[’‘]/g,"'").replace(/café/g,'cafe').match(/[a-z]+(?:'[a-z]+)*/g);
  if(!tokens||!(' '+tokens.join(' ')+' ').includes(' '+group+' '))return;
  if(!group.split(' ').includes(word)||group.split(' ').length>5)return;
  // A syllable or final consonant is easier to hear in isolation.
  const short=['stress','ending'].includes(row.clip);
  return {word,group:short?word:group,focus:row.kind==='plus'?'rhythm':row.clip};
}
function approvedMedia(reply){
  return !!reply&&typeof reply.text==='string'&&
    typeof reply.video==='string'&&/^\/api\/shadowing\/media\/[a-f0-9]{48}\.mp4$/.test(reply.video)&&
    reply.audio===reply.video&&reply.depth===reply.video.slice(0,-4)+'.bin';
}
// Both requests belong to the same playback. A slow introduction can fall
// back independently while the English example continues to render.
function requestMedia(payload,accept,signal,timeout){
  const controller=new AbortController();
  const cancel=()=>controller.abort();
  signal.addEventListener('abort',cancel,{once:true});
  const stopped=new Promise(resolve=>controller.signal.addEventListener('abort',()=>resolve(null),{once:true}));
  const timer=setTimeout(cancel,timeout);
  const request=Promise.resolve().then(()=>controller.signal.aborted?null:
    root.SM.shadowingExample(payload,controller.signal))
    .then(data=>approvedMedia(data)&&accept(data.text)?data:null).catch(()=>null);
  return Promise.race([request,stopped]).finally(()=>{
    clearTimeout(timer);
    signal.removeEventListener('abort',cancel);
  });
}
function valid(reply,base){
  return reply?.text&&reply.audio&&[reply.audio,reply.video,reply.depth].every(path=>{
    if(path==null)return true;
    const url=new URL(path,location.href);
    return url.origin===location.origin&&url.pathname.startsWith(base);
  });
}
function stop(){
  if(current)current.cancel();
}
function prepare(player){
  stop();
  if(player)player.stop();
  else root.stopAll?.();
}
function dismiss(){
  stop();
  // Cancel the request to show a tutor even if the model is still starting.
  document.querySelectorAll('.sh-coach').forEach(form=>form.dispatchEvent(new Event('tutor-dismiss')));
}
function remove(parent){
  parent.querySelectorAll('.sh-hear-tip').forEach(tip=>tip.remove());
  const aside=parent.querySelector('.sh-mentor');
  if(!aside)return;
  if(current?.aside===aside)stop();
  aside.background?.abort();
  aside.avatar?.destroy();
  aside.remove();
}
async function part(blob,range,button,en,player){
  if(player?player.busy():root.micBusy?.())return;
  if(current?.button===button){stop();return}
  prepare(player);
  const label=button.textContent;
  let node;
  const job=current={button,cancel(){
    current=null;
    if(node){node.onended=null;try{node.stop()}catch{}node.disconnect()}
    button.textContent=label;
  }};
  try{
    context??=new (window.AudioContext||window.webkitAudioContext)();
    const [buffer]=await Promise.all([blob.arrayBuffer().then(data=>context.decodeAudioData(data)),context.resume()]);
    if(current!==job)return;
    if(!button.isConnected||document.hidden){stop();return}
    node=context.createBufferSource();
    node.buffer=buffer;node.connect(context.destination);
    node.onended=()=>{if(current===job)stop()};
    button.textContent=en?'■ Stop':'■ Стоп';
    node.start(0,range.from,Math.max(.2,range.to-range.from));
  }catch{
    if(current===job){stop();button.textContent=en?'Retry clip':'Повторить отрывок'}
  }
}

function show(box,rows,en,player,{auto=false,text=''}={}){
  const primary=priority.map(kind=>rows.findIndex(row=>row.kind===kind)).find(i=>i>=0);
  if(primary===undefined)return;
  const lang=en?'en':'ru';
  const aside=document.createElement('aside');
  aside.className='sh-mentor';
  aside.lang=lang;
  aside.innerHTML='<div class="sh-avatar"></div>'+
    '<div class="sh-feedback"><strong>'+(en?'Asya · 3D tutor':'Ася · 3D-тьютор')+'</strong>'+
    '<small class="sh-feedback-privacy"></small><button type="button" class="sh-feedback-play"></button>'+
    '<label class="sh-portrait-toggle"><input type="checkbox">'+(en?'Show portrait':'Портрет')+'</label></div>'+
    '<small class="sh-feedback-state" aria-live="polite"></small><div class="sh-feedback-text"></div>';
  box.before(aside);
  const host=aside.querySelector('.sh-avatar'),toggle=aside.querySelector('.sh-portrait-toggle');
  const check=toggle.querySelector('input'),button=aside.querySelector('.sh-feedback-play');
  const hint=aside.querySelector('.sh-feedback-state'),caption=aside.querySelector('.sh-feedback-text');
  const privacy=aside.querySelector('.sh-feedback-privacy');
  privacy.id='sh-feedback-privacy-'+(++serial);
  privacy.textContent=en?'Asya analyses your recording on this device.':'Ася анализирует запись на этом устройстве.';
  const key='sh-portrait:'+(player?.tutor?.user||'local');
  check.checked=true;
  try{check.checked=localStorage.getItem(key)!=='off'}catch{}
  host.hidden=!check.checked;
  try{aside.avatar=root.ShadowAvatar?.mount(host,{en,visible:check.checked})}catch{}
  if(!aside.avatar)host.hidden=toggle.hidden=true;
  check.onchange=()=>{
    try{localStorage.setItem(key,check.checked?'on':'off')}catch{}
    host.hidden=!check.checked;
    aside.avatar?.visible(check.checked);
  };

  const choices=new Map();
  const replay=en?'▶ Replay tip':'▶ Повторить совет';
  const initial=en?'▶ Listen to tip':'▶ Послушать совет';
  const hidden=()=>!aside.isConnected||document.hidden||aside.closest('[hidden]');
  function bind(control,index){
    control.setAttribute('aria-describedby',privacy.id);
    control.onclick=()=>play(control,index);
  }
  button.textContent=initial;
  bind(button,primary);
  Array.from(box.children).forEach((card,index)=>{
    const tip=card.querySelector('.sh-hear-tip');
    if(tip)bind(tip,index);
  });
  async function play(control,index,personal){
    if(current?.button===control||control===button&&current?.aside===aside){stop();return}
    if(hidden()||(player?player.busy():root.micBusy?.()))return;
    prepare(player);
    const row=rows[index],card=box.children[index];
    if(!choices.has(index))choices.set(index,lookup(lang,row));
    const {reply,exact,fallback:local}=choices.get(index);
    if(!personal)aside.querySelector('.sh-example')?.remove();
    const previous=control.textContent;
    let main=button.textContent;
    const description=control.getAttribute('aria-label');
    if(description)control.removeAttribute('aria-label');
    hint.textContent=caption.textContent='';
    control.textContent=button.textContent=en?'■ Stop':'■ Стоп';
    const observer=new MutationObserver(()=>{if(current===job&&hidden())stop()});
    for(let el=aside;el;el=el.parentElement)
      observer.observe(el,{childList:true,attributeFilter:['hidden']});
    const abort=new AbortController();
    const job=current={button:control,aside,cancel(){
      abort.abort();
      current=null;
      observer.disconnect();
      aside.avatar?.stop();
      card.classList.remove('sh-active');
      aside.classList.remove('speaking','sh-generating');
      control.textContent=previous;
      if(description)control.setAttribute('aria-label',description);
      button.textContent=main;
      hint.textContent='';
    }};
    try{
      if(!aside.avatar)throw Error('Unavailable');
      const cloud=location.origin==='https://english-with-asya.com'&&typeof root.SM?.shadowingExample==='function';
      const cue=!personal&&reply?.cue;
      const fallback=valid(local,'/shadowing/voice/answers/')?local:null;
      if(personal&&!valid(personal,'/api/shadowing/media/'))throw Error('Unavailable');
      caption.textContent=personal?.text||reply?.text||row.line;
      const target=exampleTarget(row,text);
      if(!personal&&row.group){
        hint.textContent=(row.kind==='plus'?(en?'Example · ':'Пример · '):(en?'Practise “':'Тренируем «'))+row.group+
          (row.kind==='plus'?'':en?'”':'»');
      }
      card.classList.add('sh-active');
      const alive=()=>current===job&&!hidden()&&!(player?player.busy():root.micBusy?.());
      const done=()=>{if(current===job)stop()};
      const intro=cloud&&cue&&root.ShadowAnswers?.[cue]===reply?
        requestMedia({cue},line=>line===reply.text,abort.signal,1800):null;
      const example=cloud&&target&&!personal&&(!exact||target.word!==target.group)?
        requestMedia(target,line=>[target.word,target.group].includes(line.toLowerCase().replace(/[.?!]$/,'')),
          abort.signal,8500):null;
      async function continueExample(){
        if(!example||!alive())return done();
        hint.textContent=(en?'Example · ':'Пример · ')+row.group;
        aside.classList.add('sh-generating');
        let timer;
        const ready=await Promise.race([example,new Promise(resolve=>{timer=setTimeout(()=>resolve(null),2500)})]);
        clearTimeout(timer);
        if(current!==job)return;
        aside.classList.remove('sh-generating');
        if(!alive())return done();
        if(!ready){
          done();
          if(!hidden())hint.textContent=en?'Example unavailable. Replay the original.':'Пример пока недоступен. Послушай оригинал.';
          return;
        }
        caption.textContent=ready.text;
        hint.textContent=en?'Listen to Asya':'Послушай, как звучит';
        const replayExample=aside.querySelector('.sh-example')||document.createElement('button');
        replayExample.className='sh-example';
        replayExample.type='button';
        replayExample.textContent=(en?'▶ Example':'▶ Пример')+' · '+ready.text;
        replayExample.onclick=()=>play(replayExample,index,ready);
        aside.querySelector('.sh-feedback').append(replayExample);
        try{
          await aside.avatar.play(ready,done);
          if(current!==job)return;
          if(!alive())return done();
          main=replay;
          aside.classList.add('speaking');
        }
        catch{
          if(current!==job)return;
          done();
          if(!hidden())hint.textContent=en?'Tap to play the example.':'Нажми, чтобы услышать пример.';
        }
      }
      const privateTip=intro?await intro:null;
      if(!alive())return done();
      const answer=personal||privateTip||fallback;
      if(!answer){
        if(example)return continueExample();
        throw Error('Unavailable');
      }
      caption.textContent=answer.text;
      const afterTip=example?continueExample:done;
      try{await aside.avatar.play(answer,afterTip)}
      catch(error){
        if(!privateTip||!alive()||error?.name==='NotAllowedError')throw error;
        if(!fallback)return continueExample();
        caption.textContent=fallback.text;
        await aside.avatar.play(fallback,afterTip);
      }
      if(current!==job)return;
      if(hidden()){stop();return}
      main=replay;
      aside.classList.add('speaking');
    }catch(error){
      if(current!==job)return;
      stop();
      if(error?.name==='NotAllowedError'){
        hint.textContent=en?'Tap to play the answer.':'Нажми, чтобы услышать ответ.';
      }else{
        hint.textContent=en?'Audio unavailable. You can still read the tip.':
          'Озвучка недоступна. Подсказку можно прочитать.';
      }
    }
  }
  if(auto)play(button,primary);

  // The private loopback preview can also prepare the exact word in parallel.
  // Never delay the first response, send a recording or start another clip unprompted.
  const row=rows[primary];
  if(auto&&root.location.hostname==='127.0.0.1'&&document.body.hasAttribute('data-local-synthesis')
     &&row.part&&!lookup(lang,row).exact){
    const signal=(aside.background=new AbortController()).signal;
    const item={clip:row.clip,word:row.part.word,heard:row.part.heard};
    fetch('/api/shadowing/feedback',{method:'POST',mode:'same-origin',redirect:'error',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({lang,items:[item]}),
      referrerPolicy:'origin',signal}).then(res=>res.ok?res.json():null).then(reply=>{
        if(signal.aborted||!aside.isConnected||!valid(reply,'/api/shadowing/media/'))return;
        const extra=document.createElement('button');
        extra.type='button';
        extra.textContent=(en?'▶ With “':'▶ Со словом «')+item.word+(en?'”':'»');
        extra.onclick=()=>play(extra,primary,reply);
        aside.querySelector('.sh-feedback').append(extra);
    }).catch(()=>{});
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
root.addEventListener('pagehide',stop);
document.addEventListener('play',e=>{
  if(!e.target.closest?.('[data-asya-feedback]'))dismiss();
},true);
document.addEventListener('click',e=>{
  if(e.target.closest('#bMic,#bListen,#bMine,#bCompare,#shSoundTest,#shMic,#shCueRecord,[data-view]'))dismiss();
},true);
root.ShadowReview={show,stop,dismiss,part,remove,unlock:()=>root.ShadowAvatar?.unlock?.()};
})(window);
