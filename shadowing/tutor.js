/* Select successive practice targets inside a single source player.
   Word boundaries are estimates. An uncaptioned stream uses an explicit
   listening window, never a fabricated transcript or a synthetic voice. */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const tokens=line=>line.split(/\s+/).filter(s=>/[\p{L}\d]/u.test(s));
const clean=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}'\d]/gu,'');
const plain=s=>s.replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu,'');
const terminal=s=>/[.!?][”’"')]*$/u.test(s);
const names=['Слово','Фраза','Предложение'];
function span(cues,index,breaks,focus='',choice=-1){
  const cue=cues[index],words=tokens(cue.line);
  if(!words.length)return null;
  const target=tokens(focus).map(clean);
  let first=target.length?words.findIndex((_,i)=>target.every((w,t)=>words[i+t]&&clean(words[i+t])===w)):-1;
  if(first<0)first=words.reduce((best,w,i)=>plain(w).length>plain(words[best]).length?i:best,0);
  const key=choice>=0&&choice<words.length?choice:first;
  const canUse=breaks?.length===words.length-1&&breaks.every((v,i)=>v>(breaks[i-1]||0)&&v<(cue.b-cue.a)*1000);
  const sum=words.reduce((n,w)=>n+Math.max(2,w.length),0);
  const times=[cue.a];let weight=0;
  for(let i=1;i<words.length;i++){
    weight+=Math.max(2,words[i-1].length);
    times.push(canUse?cue.a+breaks[i-1]/1000:cue.a+(cue.b-cue.a)*weight/sum);
  }
  times.push(cue.b);
  const part=(l,r)=>{
    const a=Math.max(cue.a,times[l]-.035);
    return {a:+a.toFixed(3),b:+Math.min(cue.b,Math.max(a+.105,times[r]+.035)).toFixed(3),
      text:plain(words.slice(l,r).join(' ')),l,r};
  };
  // Keep contractions, short collocations and sentence boundaries intact.
  let l=key,r=key+1;
  while(l>0&&!terminal(words[l-1]))l--;
  while(r<words.length&&!terminal(words[r-1]))r++;
  const group=target.length>1&&key===first?target.length:3;
  const lo=Math.max(l,Math.min(key-(group===3&&target.length!==3?1:0),r-group));
  const hi=Math.min(r,lo+group);
  const chunk=part(lo,hi);
  let from=index,to=index;
  while(!l&&from>0&&cues[from-1].speaker===cue.speaker&&!terminal(cues[from-1].line)&&cue.b-cues[from-1].a<10.5&&
    cues[from].a-cues[from-1].b<.85&&tokens(cues.slice(from-1,index+1).map(c=>c.line).join(' ')).length<=36)from--;
  while(r===words.length&&!terminal(cues[to].line)&&to+1<cues.length&&cues[to+1].speaker===cue.speaker&&cues[to+1].b-cues[from].a<10.5&&
    cues[to+1].a-cues[to].b<.85&&tokens(cues.slice(from,to+2).map(c=>c.line).join(' ')).length<=36)to++;
  const before=cues.slice(from,index).map(c=>c.line).join(' '),after=cues.slice(index+1,to+1).map(c=>c.line).join(' ');
  const sentence={a:from===index?part(l,r).a:cues[from].a,b:to===index?part(l,r).b:cues[to].b,
    text:[before,words.slice(l,r).join(' '),after].filter(Boolean).join(' '),l,r};
  return {words,key,choices:[part(key,key+1),chunk,sentence]};
}
const markup=()=>'<div id="shTutor">'+
  '<div class="sh-tutor-top"><strong>Практика по шагам</strong><select id="shTutorLang" aria-label="Язык подсказок"><option value="ru">Русский</option><option value="en">English</option></select></div>'+
  '<div id="shPace" role="group" aria-label="Этапы отработки">'+names.map((n,i)=>'<button type="button" data-pace="'+i+'">'+(i+1)+' · '+n+'</button>').join('')+'</div>'+
  '<div id="shTokens" lang="en"></div><small id="shTutorTip"></small>'+
  '<div class="sh-row" id="shPractice"><button id="shReplay" type="button">▶ Послушать</button><button id="shRepeatTarget" type="button" aria-pressed="false">↻ По кругу</button><button id="shAdvance" type="button">Дальше →</button></div>'+
  '<div id="shDock"></div></div>';
class Tutor{
  constructor(p,user){
    this.p=p;this.user=user;this.stage=-1;this.word=-1;this.index=-1;
    this.storeKey='sh-coach-lang:'+user;
    try{if(localStorage.getItem(this.storeKey)==='en')$('shTutorLang').value='en'}catch{}
    $('shTutorLang').onchange=()=>{
      try{localStorage.setItem(this.storeKey,this.lang)}catch{}
      this.update();
      $('shAnalysis').querySelector('select')?.dispatchEvent(new CustomEvent('tutor-language',{detail:this.lang}));
    };
    $('shPace').onclick=e=>{
      const b=e.target.closest('[data-pace]');if(b)this.choose(+b.dataset.pace);
    };
    $('shTokens').onclick=e=>{
      const b=e.target.closest('[data-word]');
      if(b&&!p.busy()){this.word=+b.dataset.word;this.choose(0)}
    };
    $('shReplay').onclick=()=>this.choose(this.stage<0?0:this.stage);
    $('shRepeatTarget').onclick=()=>{
      if(p.busy())return;
      if(this.looping()){p.stop();$('shCount').value='1';this.update();return}
      this.choose(this.stage<0?0:this.stage,true);
    };
    $('shAdvance').onclick=()=>{
      if(p.busy())return;
      if(this.stage<2){this.choose(this.stage+1);return}
      if(p.cues[this.index+1]){
        const i=this.index+1;
        this.reset();this.index=i;this.choose(0);
      }else if(!p.cues.length){
        const next=this.target?.b||0;this.reset();p.range(next<p.end()-.2?next:0,p.end());p.play();
      }else this.choose(0);
    };
    this.dock();
  }
  get lang(){return $('shTutorLang').value}
  dock(){
    if(this.p.mode===5||this.p.speech)$('shPlayer').after($('shRecord'));
    else $('shDock').append($('shRecord'));
  }
  looping(){return $('shCount').value==='0'&&(this.p.playing||this.p.betweenLoops)}
  reset(){
    if(this.ownsCount&&$('shCount').value==='0')$('shCount').value='1';
    this.stage=-1;this.target=null;this.word=-1;this.anchor=null;this.ownsCount=false;
  }
  follow(i){
    if(this.p.dead||this.target)return;
    if(this.index!==i){this.index=i;this.word=-1}
    this.update();
  }
  info(){
    const p=this.p,i=this.index,c=p.cues[i];
    if(!c)return null;
    const bundled=['lesson','auto'].includes(p.captionSource);
    const focus=p.captionSource==='lesson'?ShadowNotes.lessons[p.item.id]?.[i]?.[0]:'';
    return span(p.cues,i,bundled?root.ShadowWordTimes?.[p.item.id]?.[i]:null,focus,this.word);
  }
  choose(stage,loop=false){
    const p=this.p;
    if(p.busy()||p.mode===5||p.speech)return;
    const info=this.info();
    let target=info?.choices[stage];
    if(!target){
      const t=this.anchor??(p.media.currentTime||0);
      const seconds=[1,3,6][stage];
      this.anchor=t;
      const b=t<.2?Math.min(seconds,p.end()):Math.min(p.end(),t);
      target={a:Math.max(0,b-seconds),b,text:''};
    }
    if(target.b-target.a<.1){
      target.a=Math.max(0,target.a-.055);target.b=Math.min(p.end(),target.b+.055);
    }
    this.stage=stage;this.target=target;
    p.range(target.a,Math.min(p.end(),target.b),true);
    $('shCount').value=loop?'0':'1';this.ownsCount=loop;
    p.play();this.update();
  }
  update(){
    const p=this.p;
    if(p.dead)return;
    const en=this.lang==='en',info=this.info(),manual=!info;
    document.querySelector('.sh-tutor-top strong').textContent=en?'Step by step':'Практика по шагам';
    $('shTutor').classList.toggle('is-manual',manual);
    const hidden=$('shText').hidden&&!!p.cues.length;
    const stage=this.stage;
    $('shTutor').hidden=p.speech||p.mode===5;
    $('shTokens').hidden=manual||hidden;
    $('shTokens').replaceChildren();
    if(info&&!hidden)info.words.forEach((w,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=w;
      b.dataset.word=i;
      const selected=this.target?i>=this.target.l&&i<this.target.r:i===info.key;
      b.setAttribute('aria-pressed',String(selected));
      $('shTokens').append(b);
    });
    document.querySelectorAll('#shPace button').forEach((b,i)=>{
      b.setAttribute('aria-pressed',String(stage===i));
      b.textContent=(i+1)+' · '+names[i]+(manual?' ~'+[1,3,6][i]+' с':'');
    });
    const n=this.index+1;
    const text=stage===2&&!hidden&&this.target?.text?this.target.text+' · ':'';
    $('shTutorTip').lang=this.lang;
    $('shTutorTip').textContent=manual?
      (en?'No timed text. Pause after a line, then choose a replay length. Adjust the start and end below.':'Без разметки. Поставь на паузу после реплики и выбери длину повтора. Границы можно уточнить ниже.'):
      text+(en?[
        'Line '+n+'. Tap a word to start or choose a step. Word timing is approximate.',
        'Match the stressed vowel, then record your word.',
        'Join the words without adding pauses. Repeat at the same speed.',
        'Follow the speaker’s rhythm and pitch. Record the whole thought.'
      ]:[
        'Реплика '+n+'. Нажми на слово или выбери этап. Границы слов примерные.',
        'Поймай ударный гласный и запиши слово.',
        'Соедини слова без лишних пауз. Повтори в ритме спикера.',
        'Повтори всю мысль с интонацией спикера. Запиши свой вариант.'
      ])[stage+1];
    $('shAdvance').textContent=stage===2?(manual?'Продолжить →':p.cues[n]?'Следующая →':'Сначала ↺'):
      ['Начать →','К фразе →','К предложению →'][stage+1];
    $('shReplay').textContent=stage<0?'▶ Слово':'▶ Ещё раз';
    this.syncLoop();
  }
  syncLoop(){
    $('shRepeatTarget').setAttribute('aria-pressed',String(this.looping()));
    $('shRepeatTarget').textContent=this.looping()?'Ⅱ Остановить':'↻ По кругу';
  }
}
const api={markup,Tutor,span,tokens};
if(typeof module!=='undefined')module.exports=api;else root.ShadowTutor=api;
})(globalThis);
