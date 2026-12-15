/* Use the documented IFrame Player API. The iframe owns CC, sound and video. */
(function(){
'use strict';
let loading;
function api(){
  if(window.YT?.Player)return Promise.resolve(YT);
  if(loading)return loading;
  loading=new Promise((resolve,reject)=>{
    const s=document.createElement('script'),previous=window.onYouTubeIframeAPIReady;
    const fail=()=>{clearTimeout(timeout);s.remove();loading=null;reject(Error('YouTube API'))};
    const timeout=setTimeout(fail,15000);
    window.onYouTubeIframeAPIReady=()=>{
      clearTimeout(timeout);
      resolve(YT);
      previous?.();
    };
    s.onerror=fail;
    s.src='https://www.youtube.com/iframe_api';
    document.head.append(s);
  });
  return loading;
}
class YouTubeMedia{
  constructor(item,frame){
    this.frame=frame;this.item=item;
    this.ended=false;this.paused=true;this.readyState=0;
    this.position=0;this.rate=1;this.size=1;this.duration=item.seconds;
  }
  connect(){
    if(this.connecting||this.dead)return;
    if(!/^https?:$/.test(location.protocol)){this.fail(153);return}
    this.connecting=true;
    this.onconnect?.();
    const {frame,item}=this;
    const params=new URLSearchParams({enablejsapi:1,origin:location.origin,playsinline:1,
      cc_load_policy:1,cc_lang_pref:'en',rel:0});
    frame.src='https://www.youtube.com/embed/'+item.yt+'?'+params;
    this.timeout=setTimeout(()=>this.fail(),20000);
    api().then(YT=>{
      if(this.dead)return;
      this.player=new YT.Player(frame,{events:{
        onReady:()=>this.ready(),
        onStateChange:e=>this.state(e.data),
        onPlaybackRateChange:e=>{if(!this.dead){this.rate=e.data;this.onrate?.(this.rate)}},
        onApiChange:()=>this.captionSize(this.size),
        onAutoplayBlocked:()=>{if(!this.dead){this.paused=true;this.onblocked?.()}},
        onError:e=>this.fail(e.data)
      }});
    }).catch(()=>this.fail());
  }
  fail(code){
    if(this.dead)return;
    clearTimeout(this.timeout);
    this.paused=true;this.requested=false;this.onerror?.(code);
  }
  ready(){
    if(this.dead)return;
    clearTimeout(this.timeout);
    this.readyState=1;
    const rates=this.player.getAvailablePlaybackRates();
    if(rates?.length){
      this.rate=rates.reduce((r,n)=>Math.abs(n-this.rate)<Math.abs(r-this.rate)?n:r);
      this.onrate?.(this.rate,rates);
    }
    this.metadata();
    this.captionSize(this.size);
    if(this.requested)this.start();
  }
  metadata(){
    const duration=this.player.getDuration();
    if(duration>0&&duration!==this.duration){this.duration=duration;this.onloadedmetadata?.()}
  }
  state(s){
    if(this.dead||!this.readyState)return;
    if(s===1){
      this.metadata();
      this.ended=false;this.paused=false;this.requested=false;
      if(this.pendingSeek!=null){
      if(this.pendingSeek>0||this.player.getCurrentTime()>0)this.player.seekTo(this.pendingSeek,true);
      this.pendingSeek=null;
    }
      this.onplay?.();
      if(!this.paused)this.onplaying?.();
    }else if(s===2&&!this.requested){
      this.paused=true;this.onpause?.();
    }else if(s===0){
      this.paused=true;this.ended=true;this.onended?.();
    }else if(s===3)this.paused=true;
  }
  captionSize(size){
    this.size=size;
    if(!this.dead&&this.readyState&&this.player.getOptions('captions')?.includes('fontSize')){
      this.player.setOption('captions','fontSize',size);
    }
  }
  set playbackRate(value){
    this.rate=value;
    if(this.readyState)this.player.setPlaybackRate(value);
  }
  get currentTime(){return this.pendingSeek??(this.readyState?this.player.getCurrentTime():this.position)??0}
  set currentTime(t){
    this.position=t;this.pendingSeek=t;
    // Seeking an unstarted video can start it. Defer a paused seek until Play.
    if(this.readyState&&!this.paused){
      this.pendingSeek=null;this.player.seekTo(t,true);
    }
  }
  start(){
    if(this.pendingSeek!=null){this.player.seekTo(this.pendingSeek,true);this.pendingSeek=null}
    this.player.setPlaybackRate(this.rate);
    this.player.playVideo();
  }
  async play(){
    this.requested=true;this.ended=false;
    if(this.readyState)this.start();
    else this.connect();
  }
  pause(){
    const needsPause=this.requested||!this.paused||this.player?.getPlayerState?.()===3;
    this.paused=true;this.requested=false;
    if(this.readyState&&needsPause)this.player.pauseVideo();
  }
  destroy(){
    this.dead=true;
    clearTimeout(this.timeout);
    this.player?.destroy();
  }
}
window.ShadowYouTube=YouTubeMedia;
})();
