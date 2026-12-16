/* Listen only on demand. Both language packs are static site assets.
   Nothing about the student's voice, words or result is sent to the host. */
(function(root){
'use strict';
const packs={
  ru:{"url":"shadowing/voice/tutor-ru.mp3?v=2949664ba3","clips":{"plus":[0.0,4.2565],"melody":[4.2565,5.3862],"pace":[9.6427,4.5822],"longer":[14.2248,5.652],"shorter":[19.8768,5.1497],"retry":[25.0265,6.3543],"quiet":[31.3807,5.199],"long":[36.5798,4.8388],"words":[41.4186,4.9959],"model":[46.4145,5.781],"note":[52.1955,4.7255],"stress":[56.921,6.3483],"up":[63.2693,5.118],"flat":[68.3873,5.143],"down":[73.5303,5.7797],"different":[79.31,4.5763],"next":[83.8863,5.3161],"practice":[89.2024,5.287],"TH":[94.4894,7.7847],"DH":[102.2741,6.4084],"W":[108.6825,5.6502],"V":[114.3327,5.234],"F":[119.5667,4.3367],"S":[123.9034,4.2575],"Z":[128.1609,5.1515],"CH":[133.3124,5.2043],"SH":[138.5168,3.3675],"IY":[141.8843,5.6752],"IH":[147.5595,4.9032],"AE":[152.4627,4.3834],"EH":[156.8461,4.4131],"UW":[161.2592,4.3838],"UH":[165.643,4.6089],"NG":[170.252,6.23],"R":[176.482,5.4365],"L":[181.9184,5.9877]}},
  en:{"url":"shadowing/voice/tutor-en.mp3?v=847a28e109","clips":{"plus":[0.0,3.8735],"melody":[3.8735,3.8723],"pace":[7.7458,3.6523],"longer":[11.3981,3.8264],"shorter":[15.2245,3.4079],"retry":[18.6324,6.0101],"quiet":[24.6425,4.1957],"long":[28.8382,3.7394],"words":[32.5776,4.8591],"model":[37.4367,3.8154],"note":[41.2522,4.6895],"stress":[45.9417,4.9449],"up":[50.8865,3.8198],"flat":[54.7063,3.9997],"down":[58.706,3.8136],"different":[62.5196,3.5372],"next":[66.0568,4.6314],"practice":[70.6882,5.1676],"TH":[75.8558,6.7295],"DH":[82.5853,6.0265],"W":[88.6118,5.2699],"V":[93.8818,4.4139],"F":[98.2956,4.1509],"S":[102.4466,3.8148],"Z":[106.2614,4.5341],"CH":[110.7954,3.9884],"SH":[114.7838,4.3019],"IY":[119.0857,4.5491],"IH":[123.6347,4.0464],"AE":[127.6811,5.1494],"EH":[132.8305,3.2397],"UW":[136.0702,4.1265],"UH":[140.1967,4.2322],"NG":[144.4289,5.7951],"R":[150.2241,5.0259],"L":[155.25,4.5564]}}
};
const portrait=`<svg viewBox="0 0 180 194" class="sh-face" aria-hidden="true">
  <defs>
    <linearGradient id="shSkin" x1=".2" y1="0" x2=".8" y2="1"><stop stop-color="#ffdbc1"/><stop offset="1" stop-color="#f3b18b"/></linearGradient>
    <linearGradient id="shHair" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#924834"/><stop offset=".55" stop-color="#582a27"/><stop offset="1" stop-color="#3a2022"/></linearGradient>
    <clipPath id="shRound"><rect x="3" y="5" width="174" height="186" rx="85"/></clipPath>
  </defs>
  <g clip-path="url(#shRound)">
    <rect width="180" height="194" fill="#f3d6c1"/>
    <path fill="#fff1df" d="M1 99Q42 21 104 39T196 8v180H0Z"/>
    <path fill="#48211f" d="M31 88C28 26 64 15 92 16c57 0 62 50 63 86 0 23 16 23 10 52l-20 23H27c-21-23-7-47 0-59Z"/>
    <path fill="#21665f" d="M8 198q2-33 26-43l39-13h38l32 11q25 11 28 45Z"/>
    <path fill="#104741" d="m48 195-10-31 18 28m79 4 11-33-20 28"/>
    <path fill="#f0ac88" d="m75 117-3 27q20 23 41-1l-4-31Z"/>
    <path fill="#cd8068" d="M74 126q18 19 38 6l-2-16Z"/>
    <path fill="#fff8e5" d="m70 137 22 20-20 12-12-23Zm43 0-21 20 20 12 11-23Z"/>
    <path fill="#e9b65c" d="M92 174a3 3 0 1 1 0 .01"/>
    <path fill="url(#shSkin)" d="M45 74Q43 30 92 28q43 0 43 48l-5 25q-5 18-23 29-15 11-32-1-22-12-25-34Z"/>
    <path fill="#f1a281" d="M56 93q7-6 20 4-10 7-20-4m51 3q9-8 18-4-5 11-18 4" opacity=".7"/>
    <g fill="none" stroke="#582825" stroke-linecap="round">
      <path stroke-width="3.3" d="M60 71q7-7 19-3m23 0q11-5 19 1"/>
      <path stroke="#c8775c" stroke-width="1.8" d="m92 83-3 13q3 3 7 1"/>
    </g>
    <g class="sh-eyes">
      <g fill="#fff9f2"><path d="M59 83q9-11 21 0-10 9-21 0"/><path d="M102 82q9-11 20-1-10 10-20 1"/></g>
      <g fill="#3b4132"><circle cx="71" cy="82" r="5.6"/><circle cx="112" cy="81" r="5.6"/></g>
      <g fill="#291b1c"><circle cx="71" cy="82" r="3.3"/><circle cx="112" cy="81" r="3.3"/></g>
      <g fill="white"><circle cx="73" cy="80" r="1.6"/><circle cx="114" cy="79" r="1.6"/></g>
      <path fill="none" stroke="#462027" stroke-width="2.2" stroke-linecap="round" d="M56 78q3 4 5 3 9-8 19 2m22-1q8-10 18-3l5-3"/>
    </g>
    <g class="sh-mouth"><path fill="#9e3a47" d="M78 108q12 2 15-1 4 2 13-2-10 21-28 3"/><path fill="#fff" d="M81 109q9 2 22-2-9 8-22 2"/></g>
    <path fill="url(#shHair)" d="M98 25C87 0 33 23 31 78c-3 49-17 45-15 70q3 24 28 30-20-20 1-36c21-24-1-45 10-78q25 0 49-26 10 23 31 34-1 21-6 37c-10 36 32 37 19 67q27-8 12-35c-22-34 2-57-11-83-9-29-30-43-51-33Z"/>
    <path stroke="#af6845" stroke-width="2" fill="none" stroke-linecap="round" d="M48 61q31-11 42-29m-52 95q14-11 6-38m72-57q18 7 23 27m-3 57q-2 13 11 19"/>
    <path d="M32 80C22-3 153-10 148 80" stroke="#491c32" stroke-width="8" fill="none"/>
    <path d="M32 68C34-2 143-3 148 66" stroke="#cf8470" stroke-width="2.7" fill="none"/>
    <g fill="#862344" stroke="#551931" stroke-width="2">
      <rect x="24" y="66" width="22" height="42" rx="10"/><rect x="135" y="66" width="21" height="42" rx="10"/>
    </g>
    <g fill="#ecbb76"><rect x="28" y="73" width="5" height="26" rx="2.5"/><rect x="148" y="73" width="5" height="26" rx="2.5"/></g>
    <path d="M144 98q-2 22-30 21" stroke="#472a32" stroke-width="3" fill="none"/>
    <rect fill="#41282e" x="108" y="115" width="14" height="8" rx="4"/>
  </g>
</svg>`;
let context,current;
const pending={};
function load(lang){
  if(!pending[lang]){
    pending[lang]=fetch(packs[lang].url,{credentials:'omit'}).then(res=>{
      if(!res.ok)throw Error('voice unavailable');
      return res.arrayBuffer();
    }).then(data=>context.decodeAudioData(data)).catch(error=>{delete pending[lang];throw error});
  }
  return pending[lang];
}
function stop(){
  if(current)current.cancel();
}
function dismiss(){
  stop();
  // Cancel the request to show a tutor even if the model is still starting.
  document.querySelectorAll('.sh-coach').forEach(form=>form.dispatchEvent(new Event('tutor-dismiss')));
}
function show(box,rows,en,player){
  const lang=en?'en':'ru';
  const aside=document.createElement('aside');
  aside.className='sh-mentor';
  aside.lang=lang;
  aside.innerHTML=portrait+'<strong>'+(en?'Your tutor':'Твой тьютор')+'</strong><button type="button"></button><small role="alert"></small>';
  box.before(aside);
  const button=aside.querySelector('button'),hint=aside.querySelector('small');
  const label=()=>{button.textContent=en?'▶ Listen':'▶ Послушать'};
  label();
  button.onclick=async()=>{
    if(player?.busy())return;
    if(current?.button===button){stop();return}
    stop();player?.stop();
    if(!player)window.speechSynthesis?.cancel();
    hint.textContent='';
    button.textContent=en?'Loading…':'Загрузка…';
    let frame,idx=-1;
    const nodes=[];
    const job=current={button,cancel(){
      current=null;
      cancelAnimationFrame(frame);
      for(const node of nodes){try{node.stop()}catch{} node.disconnect()}
      box.querySelector('.sh-active')?.classList.remove('sh-active');
      aside.style.removeProperty('--mouth');
      aside.classList.remove('speaking');
      label();
    }};
    try{
      context??=new (window.AudioContext||window.webkitAudioContext)();
      const [buffer]=await Promise.all([load(lang),context.resume()]);
      if(current!==job)return;
      if(!aside.isConnected||document.hidden||aside.closest('[hidden]')){stop();return}
      button.textContent=en?'■ Stop':'■ Стоп';
      aside.classList.add('speaking');
      const samples=buffer.getChannelData(0),rate=buffer.sampleRate;
      let start=context.currentTime+.055;
      const markers=rows.map(row=>{
        const [offset,length]=packs[lang].clips[row.clip]||packs[lang].clips.retry;
        const audio=context.createBufferSource();
        audio.buffer=buffer;audio.connect(context.destination);
        audio.start(start,offset,length);
        nodes.push(audio);
        const marker={start,offset};
        start+=length+.095;
        return marker;
      });
      nodes.at(-1).onended=()=>{if(current===job)stop()};
      function update(){
        if(current!==job)return;
        if(!aside.isConnected||document.hidden||aside.closest('[hidden]')){stop();return}
        const t=context.currentTime;
        if(idx+1<markers.length&&t>=markers[idx+1].start){
          box.children[idx]?.classList.remove('sh-active');
          box.children[++idx]?.classList.add('sh-active');
        }
        if(idx>=0){
          const pos=Math.floor((markers[idx].offset+t-markers[idx].start)*rate);
          let energy=0;
          for(let j=pos;j<pos+640&&j<samples.length;j+=4)energy+=samples[j]*samples[j];
          aside.style.setProperty('--mouth',String(.43+Math.min(.94,Math.sqrt(energy/160)*6)));
        }
        frame=requestAnimationFrame(update);
      }
      update();
    }catch{
      if(current!==job)return;
      stop();hint.textContent=en?'Audio is unavailable. Try again.':'Голос не загрузился. Попробуй ещё раз.';
    }
  };
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('play',dismiss,true);
document.addEventListener('click',e=>{
  if(!e.target.closest('.sh-mentor')&&e.target.closest('#bMic,#bListen,#shMic,#shCueRecord,[data-view]'))dismiss();
},true);
root.ShadowReview={show,stop,dismiss};
})(window);
