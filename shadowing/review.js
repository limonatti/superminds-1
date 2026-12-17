/* Every correction can start locally, including a word never seen before. */
(function(root){
'use strict';
let context,current,serial=0;
const priority=['sound','stress','retry','pace','tone','plus','note','next'];

const groups={model:'retry',words:'retry',note:'retry',melody:'plus',longer:'pace',
  shorter:'pace',different:'tone',flat:'tone',up:'tone',down:'tone',next:'practice'};
function lookup(lang,row){
  const catalog=root.ShadowAnswers||{};
  const sound=lang+':'+row.clip;
  const word=row.part?.word?.toLowerCase();
  const exact=word&&catalog[sound+':'+word+':'+row.part.heard];
  const reply=exact||catalog[sound]||catalog[lang+':'+(groups[row.clip]||row.kind)];
  return {reply,exact:!!exact};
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

function show(box,rows,en,player,{auto=false}={}){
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
    const {reply,exact}=lookup(lang,row);
    const answer=personal||reply;
    const previous=control.textContent;
    let main=button.textContent;
    const description=control.getAttribute('aria-label');
    if(description)control.removeAttribute('aria-label');
    hint.textContent=caption.textContent='';
    control.textContent=button.textContent=en?'■ Stop':'■ Стоп';
    const observer=new MutationObserver(()=>{if(current===job&&hidden())stop()});
    for(let el=aside;el;el=el.parentElement)
      observer.observe(el,{childList:true,attributeFilter:['hidden']});
    const job=current={button:control,aside,cancel(){
      current=null;
      observer.disconnect();
      aside.avatar?.stop();
      card.classList.remove('sh-active');
      aside.classList.remove('speaking');
      control.textContent=previous;
      if(description)control.setAttribute('aria-label',description);
      button.textContent=main;
      hint.textContent='';
    }};
    try{
      if(!aside.avatar||!valid(answer,personal?'/api/shadowing/media/':'/shadowing/voice/answers/'))
        throw Error('Unavailable');
      caption.textContent=answer.text;
      if(!personal&&!exact&&row.part){
        hint.textContent=(en?'Practise “':'Тренируем «')+row.part.word+(en?'”':'»');
      }
      card.classList.add('sh-active');
      await aside.avatar.play(answer,()=>{if(current===job)stop()});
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
