/* Local microphone feedback and short, seekable previews for Shadowing.
   The analyser is never connected to speakers. No input IDs are persisted. */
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
  const step=Math.ceil(rate*.025);
  for(let i=0;i<data.length;i+=step){
    const end=Math.min(i+step,data.length);
    let energy=0;
    for(let k=i;k<end;k++){
      peak=Math.max(peak,Math.abs(data[k]));
      energy+=data[k]*data[k];
    }
    const rms=Math.sqrt(energy/(end-i));
    if(rms>.0005)ms+=(end-i)*1000/rate;
    loudest=Math.max(loudest,rms);
  }
  const quiet=ms<70||loudest<.0008;
  const gain=quiet?1:Math.max(1,Math.min(8,.82/peak,.11/loudest));
  return {quiet,gain,peak,loudest};
}
function wave(data,rate,gain){
  const pcm=new ArrayBuffer(44+data.length*2),v=new DataView(pcm);
  const label=(at,str)=>{for(let i=0;i<str.length;i++)v.setUint8(at+i,str.charCodeAt(i))};
  const u16=(at,n)=>v.setUint16(at,n,true),u32=(at,n)=>v.setUint32(at,n,true);
  label(0,'RIFF');u32(4,pcm.byteLength-8);label(8,'WAVEfmt ');u32(16,16);u16(20,1);u16(22,1);
  u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16);label(36,'data');u32(40,pcm.byteLength-44);
  for(let i=0;i<data.length;i++)v.setInt16(44+i*2,Math.round(Math.min(1,Math.max(-1,data[i]*gain))*32767),true);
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
class Input{
  constructor(){
    this.select=$('shInput');
    this.devices=navigator.mediaDevices;
    this.version=0;
    this.onDevices=()=>this.choices();
    this.devices?.addEventListener?.('devicechange',this.onDevices);
    this.select.onchange=()=>{
      this.issue='';
      this.warning();
    };
    $('shMacInput').onclick=()=>{
      if(this.select.disabled||!this.builtin)return;
      this.select.value=this.builtin.deviceId;
      this.select.onchange();
    };
    // Enumeration does not ask for capture. Chrome reveals labels after permission.
    this.choices();
    this.media=this.devices?.getUserMedia?{getUserMedia:constraints=>{
      const device=this.select.value;
      this.issue='';
      this.warning();
      return this.devices.getUserMedia({...constraints,audio:{...constraints.audio,
        channelCount:{ideal:1},autoGainControl:true,...(device?{deviceId:{exact:device}}:{})}}).catch(e=>{
          if(!this.dead){
            if(e.name!=='NotAllowedError'){
              this.issue='Не удалось подключить микрофон. Выбери в списке встроенный или другой доступный микрофон.';
              this.warning();this.choices();
            }
          }
          throw e;
        });
    }}:null;
  }
  async choices(){
    const version=++this.version;
    try{
      const mics=(await this.devices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId&&d.label);
      if(this.dead||version!==this.version)return;
      const selected=this.select.value,old=this.select.selectedOptions[0]?.text;
      const system=mics.find(d=>d.deviceId==='default')||mics[0];
      this.builtin=mics.find(d=>d.deviceId!=='default'&&!/iphone|continuity/i.test(d.label)&&
        /macbook|imac|built.?in microphone|встроенн.*микрофон/i.test(d.label));
      this.select.replaceChildren(new Option(system?.label||'Как в браузере',''));
      for(const d of mics)if(d.deviceId!=='default')this.select.add(new Option(d.label,d.deviceId));
      if(selected&&!mics.some(d=>d.deviceId===selected)){
        this.select.add(new Option(old||'Отключённый микрофон',selected));
        this.issue='Выбранный микрофон отключён. Выбери другой в списке.';
      }
      this.select.value=selected;
      this.warning();
    }catch{/* The default input can still be used without a device list. */}
  }
  warning(){
    if(this.dead)return;
    const label=this.stream?.getAudioTracks()[0]?.label||this.select.selectedOptions[0]?.text||'';
    const phone=/iphone|continuity|непрерывн.*камер/i.test(label);
    const text=this.issue||(phone?'Выбран микрофон iPhone. Если голос пропадает, выбери микрофон Mac и запиши ещё раз.':'');
    $('shMicWarning').hidden=!text;
    $('shInputHint').textContent=text;
    $('shMacInput').hidden=!text||!this.builtin||this.select.disabled||this.builtin.deviceId===this.select.value;
  }
  destroy(){
    this.dead=true;
    this.devices?.removeEventListener?.('devicechange',this.onDevices);
    this.stop();
    $('shMicWarning').hidden=true;
    this.select.disabled=false;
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
      let max=0;
      const begin=performance.now();
      $('shInputMeter').hidden=false;
      const update=()=>{
        analyser.getFloatTimeDomainData(data);
        let sum=0;
        for(const s of data)sum+=s*s;
        const rms=Math.sqrt(sum/data.length);
        max=Math.max(max,rms);
        $('shLevelBar').value=Math.min(1,Math.max(0,1+Math.log10(rms||1e-6)/3.3));
        const noSound=track?.muted||track?.readyState==='ended'||(ctx.currentTime>.5&&performance.now()-begin>1600&&max<.0008);
        if(track?.readyState==='ended'&&!this.issue){
          this.issue='Микрофон отключился во время записи. Выбери доступный вход и повтори.';
          this.warning();
        }
        $('shLevelMessage').textContent=noSound?'Нет сигнала. Проверь микрофон.':ctx.state==='running'?(max>.003?'Сигнал есть':'Произнеси фразу'):'Идёт запись';
      };
      update();this.timer=setInterval(update,80);
    }catch{this.stop()}
  }
  stop(){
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
