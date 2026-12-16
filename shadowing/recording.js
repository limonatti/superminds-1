/* Local microphone feedback and short, seekable previews for Shadowing.
   The analyser is never connected to speakers. Only explicit choices are remembered in this browser. */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
function strongest(buffer){
  let signal,energy=-1;
  for(let n=0;n<buffer.numberOfChannels;n++){
    const data=buffer.getChannelData(n);
    let sum=0;
    for(let i=0;i<data.length;i++)sum+=data[i]*data[i];
    if(sum>energy){energy=sum;signal=data}
  }
  return signal;
}
function levels(data,rate){
  // Work in short windows, so that a long pause or a single click does not set the gain.
  let peak=0,loudest=0,ms=0;
  const active=[];
  const step=Math.ceil(rate*.025);
  for(let i=0;i<data.length;i+=step){
    const end=Math.min(i+step,data.length);
    let energy=0;
    for(let k=i;k<end;k++){
      peak=Math.max(peak,Math.abs(data[k]));
      energy+=data[k]*data[k];
    }
    const rms=Math.sqrt(energy/(end-i));
    if(rms>.0005){active.push(rms);ms+=(end-i)*1000/rate}
    loudest=Math.max(loudest,rms);
  }
  const quiet=ms<70||loudest<.0008;
  // Ignore isolated transients when normalising quiet speech, not when detecting silence.
  active.sort((a,b)=>a-b);
  const level=active[Math.max(0,Math.floor((active.length-1)*.95))];
  const gain=quiet?1:Math.max(1,Math.min(32,.1/level));
  return {quiet,gain,peak,loudest};
}
function wave(data,rate,gain){
  const pcm=new ArrayBuffer(44+data.length*2),v=new DataView(pcm);
  const label=(at,str)=>{for(let i=0;i<str.length;i++)v.setUint8(at+i,str.charCodeAt(i))};
  const u16=(at,n)=>v.setUint16(at,n,true),u32=(at,n)=>v.setUint32(at,n,true);
  label(0,'RIFF');u32(4,pcm.byteLength-8);label(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
  u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);label(36,'data');u32(40,pcm.byteLength-44);
  for(let i=0;i<data.length;i++){
    const x=data[i]*gain;
    const limited=gain>1&&Math.abs(x)>.8?Math.sign(x)*(.8+.2*Math.tanh((Math.abs(x)-.8)/.2)):x;
    v.setInt16(44+i*2,Math.round(Math.min(1,Math.max(-1,limited))*32767),true);
  }
  return new Blob([pcm],{type:'audio/wav'});
}
async function preview(blob,duration){
  // Browser recordings may lack a seekable duration. Keep the raw take for analysis.
  if(duration>30||!root.OfflineAudioContext)return {};
  try{
    const context=new OfflineAudioContext(1,1,24000);
    const audio=await context.decodeAudioData(await blob.arrayBuffer());
    if(!audio.length||audio.duration>31)return {};
    const data=strongest(audio),info=levels(data,audio.sampleRate);
    return {...info,preview:wave(data,audio.sampleRate,info.gain)};
  }catch{return {}}
}
const phoneLabel=/iphone|continuity|непрерывн.*камер/i;
function macMicrophone(mics){
  const physical=mics.filter(d=>!['default','communications'].includes(d.deviceId)&&!phoneLabel.test(d.label)&&
    !/airpods|bluetooth|virtual|aggregate|виртуальн/i.test(d.label));
  const named=physical.find(d=>/macbook|макбук|imac/i.test(d.label));
  if(named)return named;
  if(/mac/i.test(navigator.userAgentData?.platform||navigator.platform||''))
    return physical.find(d=>/(built[ -]?in|internal) mic|встроенн.*микрофон|микрофон.*встроенн/i.test(d.label));
}
// This short, local two-note check uses the same default output as the take.
function testSound(){
  const rate=24000,data=new Float32Array(rate*.68);
  for(let i=0;i<data.length;i++){
    const t=i/rate,beat=t%.34;
    if(beat<.28)data[i]=.14*Math.sin(Math.PI*beat/.28)*Math.sin(2*Math.PI*(t<.34?440:660)*t);
  }
  return wave(data,rate,1);
}
class Input{
  constructor(userId){
    this.select=$('shInput');
    this.devices=navigator.mediaDevices;
    this.version=0;
    this.request=0;
    this.key='sh-input-v1:'+userId;
    this.preference=null;
    try{this.preference=localStorage.getItem(this.key)}catch{}
    this.onDevices=()=>this.choices();
    this.devices?.addEventListener?.('devicechange',this.onDevices);
    this.select.onchange=()=>{
      this.preference=this.select.value===this.builtin?.deviceId?'@mac':this.select.value;
      try{localStorage.setItem(this.key,this.preference)}catch{}
      this.issue='';this.missing=false;
      this.warning();
    };
    $('shMacInput').onclick=()=>{
      if(this.select.disabled||!this.builtin)return;
      this.select.value=this.builtin.deviceId;
      this.select.onchange();
    };
    $('shSoundTest').onclick=()=>{
      if(this.select.disabled||this.dead)return;
      const hint=$('shSoundHint');
      if(!this.test){
        this.testUrl=URL.createObjectURL(testSound());
        this.test=new Audio(this.testUrl);
      }
      this.test.currentTime=0;
      hint.textContent='Должны прозвучать два сигнала. Если их не слышно, проверь звук вкладки и устройство вывода.';
      this.test.play().catch(e=>{
        if(!this.dead&&e.name!=='AbortError')hint.textContent='Браузер не смог включить тестовый звук.';
      });
    };
    // Enumeration does not ask for capture. Chrome reveals labels after permission.
    this.choices();
    this.media=this.devices?.getUserMedia?{getUserMedia:constraints=>this.open(constraints)}:null;
  }
  lock(busy){
    this.select.disabled=busy;
    $('shSoundTest').disabled=busy;
    if(busy){
      this.test?.pause();
      $('shSoundHint').textContent='';
    }
    this.warning();
  }
  async open(constraints){
    const request=++this.request;
    const check=()=>{
      if(this.dead||request!==this.request)throw new DOMException('Cancelled','AbortError');
    };
    const acquire=device=>this.devices.getUserMedia({...constraints,audio:{...constraints.audio,
      channelCount:{ideal:1},autoGainControl:true,...(device?{deviceId:{exact:device}}:{})}});
    this.issue='';
    let stream;
    try{
      await this.choices();check();
      let wanted=this.select.value;
      try{stream=await acquire(wanted)}
      catch(e){
        if(!['NotReadableError','NotFoundError','OverconstrainedError'].includes(e.name))throw e;
        // A failed first request can still have granted access to device labels.
        check();await this.choices();check();
        const next=this.select.value;
        if(!next||next===wanted)throw e;
        wanted=next;
        stream=await acquire(next);
      }
      check();
      if(!wanted&&this.preference!==''){
        // Once permission is granted, resolve the input before starting MediaRecorder.
        await this.choices();check();
        const next=this.select.value,track=stream.getAudioTracks()[0];
        if(next&&track?.getSettings?.().deviceId!==next&&track?.label!==this.select.selectedOptions[0]?.text){
          stream.getTracks().forEach(t=>t.stop());
          stream=await acquire(next);
          check();
        }
      }
      return stream;
    }catch(e){
      stream?.getTracks().forEach(t=>t.stop());
      if(!this.dead&&request===this.request&&e.name!=='NotAllowedError'&&e.name!=='AbortError'){
        this.issue='Не удалось подключить микрофон. Выбери в списке другой доступный микрофон.';
        this.warning();
      }
      throw e;
    }
  }
  choices(){
    return this.pendingChoices=this.refresh(++this.version);
  }
  async refresh(version){
    try{
      const mics=(await this.devices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId&&d.label);
      if(this.dead)return;
      // A devicechange may race enumeration just after granting permission.
      if(version!==this.version)return this.pendingChoices;
      const system=mics.find(d=>d.deviceId==='default');
      this.builtin=macMicrophone(mics);
      const pref=this.preference;
      const manual=pref===''||mics.some(d=>d.deviceId===pref);
      const selected=manual?pref:this.builtin?.deviceId||'';
      this.missing=mics.length>0&&pref!==null&&!manual&&(pref!=='@mac'||!this.builtin);
      if(this.select.value!==selected)this.issue='';
      this.select.replaceChildren(new Option(system?.label||'Как в браузере',''));
      for(const d of mics)if(d.deviceId!=='default')this.select.add(new Option(d.label,d.deviceId));
      this.select.value=selected;
      this.warning();
    }catch{
      if(version!==this.version)return this.pendingChoices;
      // Keep the current selection if the browser cannot list devices.
    }
  }
  warning(){
    if(this.dead)return;
    const label=this.stream?.getAudioTracks()[0]?.label||this.select.selectedOptions[0]?.text||'';
    const phone=phoneLabel.test(label);
    const text=this.issue||(phone?'Выбран микрофон iPhone. Если голос пропадает, выбери микрофон Mac и запиши ещё раз.':this.missing?'Сохранённый микрофон отключён. Сейчас выбран '+label+'.':'');
    $('shMicWarning').hidden=!text;
    $('shInputHint').textContent=text;
    $('shMacInput').hidden=!text||!this.builtin||this.select.disabled||this.builtin.deviceId===this.select.value;
  }
  destroy(){
    this.dead=true;
    this.devices?.removeEventListener?.('devicechange',this.onDevices);
    this.stop();
    $('shMicWarning').hidden=true;
    this.test?.pause();
    if(this.testUrl)URL.revokeObjectURL(this.testUrl);
    $('shSoundHint').textContent='';
    this.lock(false);
  }
  start(stream){
    this.stop();
    this.stream=stream;
    this.choices();
    const track=stream.getAudioTracks()[0];
    $('shInputName').textContent=track?.label||'Микрофон';
    try{
      const AC=root.AudioContext||root.webkitAudioContext;
      // A silent sink keeps the input meter independent of the output device.
      const ctx=this.ctx=new AC({sinkId:{type:'none'}});
      ctx.resume().catch(()=>{});
      this.source=ctx.createMediaStreamSource(stream);
      const analyser=this.analyser=ctx.createAnalyser();
      analyser.fftSize=2048;this.source.connect(analyser);
      const data=new Float32Array(analyser.fftSize);
      let lastSound=performance.now(),lastClear=-Infinity;
      $('shInputMeter').hidden=false;
      const update=()=>{
        analyser.getFloatTimeDomainData(data);
        let sum=0;
        for(const s of data)sum+=s*s;
        const rms=Math.sqrt(sum/data.length);
        const now=performance.now();
        if(rms>=.0008)lastSound=now;
        if(rms>.003)lastClear=now;
        $('shLevelBar').value=Math.min(1,Math.max(0,1+Math.log10(rms||1e-6)/3.3));
        const noSound=track?.muted||track?.readyState==='ended'||(ctx.currentTime>.5&&now-lastSound>1500);
        if(track?.readyState==='ended'&&!this.issue){
          this.issue='Микрофон отключился во время записи. Выбери доступный вход и повтори.';
          this.warning();
        }
        $('shLevelMessage').textContent=noSound?'Нет сигнала. Проверь микрофон.':ctx.state==='running'?(now-lastClear<650?'Сигнал есть':rms>=.0008?'Тихий сигнал':'Произнеси фразу'):'Идёт запись';
      };
      update();this.timer=setInterval(update,80);
    }catch{this.stop()}
  }
  stop(){
    this.request++;
    clearInterval(this.timer);this.stream=null;
    this.source?.disconnect();this.analyser?.disconnect();
    this.ctx?.close().catch(()=>{});
    this.source=this.analyser=this.ctx=null;
    $('shInputMeter').hidden=true;
  }
}
const api={Input,preview,levels,wave,strongest};
if(typeof module==='object')module.exports=api;
else root.ShadowRecording=api;
})(globalThis);
