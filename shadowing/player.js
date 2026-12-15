/* Playback owns its callbacks and the microphone for one material at a time. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=SMUI.esc;
const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const rates=[.5,.65,.75,.85,1,1.15,1.25,1.5];
class Player {
  constructor(item,activity,saveWord){
    this.item=item;
    this.activity=activity;
    this.speech=item.kind==='speech';
    this.generation=0;
    this.lines=item.lines;
    this.cues=[];
    this.index=0;this.rep=1;
    this.mode=0;
    this.a=0; this.b=item.seconds;
    this.rate=({A1:.75,A2:.85})[item.level]||1;
    const tag=item.kind==='video'?'video':'audio';
    $('shPlayer').innerHTML=`
      <p id="shQuestion" lang="en" hidden>${esc(item.prompt)}</p>
      <div id="shOriginal">
        ${this.speech?'':`<${tag} id="shMedia" controls playsinline preload="none" aria-label="Образец" src="${esc(item.url)}"></${tag}>`}
        <div class="sh-row transport">
          <button id="shPrev" aria-label="Назад">${this.speech?'← Назад':'−5 с'}</button>
          <button id="shPlay" class="dark">▶ Слушать</button>
          <button id="shNext" aria-label="Вперёд">${this.speech?'Дальше →':'+5 с'}</button>
          <button id="shOnce">↻ Ещё раз</button>
          <button id="shHide" aria-expanded="true" aria-controls="shText">Скрыть текст</button>
        </div>
        <div class="sh-row repeat-config">
          <label>Скорость<select id="shRate">${rates.map(r=>`<option value="${r}">${r}×</option>`).join('')}</select></label>
          <label>${this.speech?'Каждую фразу':'Фрагмент'}<select id="shCount">
            <option value="1">1 раз</option><option value="3">3 раза</option><option value="5">5 раз</option>
            <option value="0">По кругу</option></select></label>
          <label class="sh-check"><input type="checkbox" id="shGap">Пауза для ответа</label>
          <b id="shRep"></b>
        </div>
        ${this.speech?`<details id="shBounds"><summary id="shSelection">Выбрать отрывок</summary>
          <div class="sh-row bounds"><label>С фразы<select id="shA"></select></label>
            <label>По<select id="shB"></select></label><button id="shFull">Весь текст</button></div></details>`:
          `<div class="sh-row bounds"><button id="markA">Начало здесь</button><button id="markB">Конец здесь</button>
            <strong id="shSelection"></strong><button id="shFull">Весь выпуск</button></div>
          <details><summary>Точное время и субтитры</summary><div class="sh-row bounds">
            <label>От, с<input id="shA" type="number" step=".1" min="0"></label>
            <label>До, с<input id="shB" type="number" step=".1" min="0.1"></label></div>
          <label class="sh-sub">Свои субтитры VTT или SRT<input type="file" id="subFile" accept=".srt,.vtt"></label></details>`}
        <small id="shMessage" role="status"></small>
        <div id="shText" lang="en"></div>
        <div id="shFocus" class="sh-row"><span id="shPosition"></span><button id="shSaveLine">В словарь</button></div>
      </div>`;
    this.media=$('shMedia');
    if(this.speech){
      for(const id of ['shA','shB']) $(id).innerHTML=this.lines.map((_,i)=>`<option value="${i}">${i+1}</option>`).join('');
      this.b=this.lines.length-1;
      this.lang='en-'+item.accent;
      this.message('Нажми на строку, чтобы отработать её отдельно.');
      window.SM_voicesReady?.().then(()=>{
        if(!this.dead && !SM_voices(this.lang).length) this.message('Голос для этого акцента не найден. Звучание зависит от голосов браузера.');
      });
    }else this.bindMedia();
    this.range(0,this.b);
    $('shRate').value=this.rate;
    $('shRate').onchange=e=>{
      this.rate=+e.target.value;
      if(this.media){this.media.defaultPlaybackRate=this.rate;this.media.playbackRate=this.rate}
      else if(this.playing)this.play(this.index,this.b);
    };
    $('shPlay').onclick=()=>this.toggle();
    $('shFull').onclick=()=>this.range(0,this.end());
    $('shCount').onchange=()=>{this.rep=1;this.counter()};
    $('shPrev').onclick=()=>this.move(-1);
    $('shNext').onclick=()=>this.move(1);
    $('shOnce').onclick=()=>{
      if(this.speech)this.play(this.index,this.index);
      else this.play();
    };
    $('shHide').onclick=()=>this.text($('shText').hidden);
    $('shA').onchange=()=>{const a=+$('shA').value;this.range(a,this.speech?Math.max(a,this.b):this.b)};
    $('shB').onchange=()=>{const b=+$('shB').value;this.range(this.speech?Math.min(b,this.a):this.a,b)};
    $('shSaveLine').onclick=()=>{
      const selection=window.getSelection();
      const selected=selection?.anchorNode && $('shText').contains(selection.anchorNode) && selection.toString().trim();
      saveWord(selected||this.lines[this.index]||'','');
    };
    this.renderLines();
    this.mine=$('shMine');
    this.mine.onplay=()=>{this.stop(false);this.activity('replay')};
    $('shMic').onclick=()=>this.record();
    $('shCompare').onclick=()=>this.play(this.take.a,this.take.b,true);
    this.takes=[];this.takeNumber=0;
    $('shTakes').onchange=e=>this.useTake(this.takes[+e.target.value]);
    this.clearTake();
  }
  message(t){$('shMessage').textContent=t}
  end(){return this.speech?this.lines.length-1:this.duration||this.item.seconds}
  setMode(mode){
    this.stop();
    this.mode=mode;
    $('shGap').checked=mode===1;
    $('shQuestion').hidden=mode!==5;
    $('shOriginal').hidden=mode===5;
    this.text(mode!==3&&mode!==5);
    $('shCompare').hidden=mode===5;
    $('shRecord').classList.toggle('featured',mode>=4);
    $('shMic').textContent=mode===5?'Записать ответ':'Записать себя';
    if(this.media&&this.cues.length)this.message("Подсветка по загруженным субтитрам.");
    if(this.media&&!this.cues.length){
      this.message(mode===1?'Отметь начало и конец фразы. После неё оставлю паузу для ответа.':
        mode===2?'Добавь файл VTT или SRT либо выбери в библиотеке формат «С текстом по фразам».':
        'В RSS нет текста с таймкодами. Можно подключить свои субтитры.');
    }
  }
  text(visible){
    const has=this.lines.length>0;
    $('shText').hidden=!visible||!has;
    $('shSaveLine').hidden=!visible||!has;
    $('shHide').hidden=!has;
    $('shHide').textContent=visible?'Скрыть текст':'Показать текст';
    $('shHide').setAttribute('aria-expanded',String(visible&&has));
  }
  renderLines(){
    $('shText').innerHTML=this.lines.map((line,i)=>`<button data-line="${i}"><span>${this.cues.length?clock(this.cues[i].a):String(i+1).padStart(2,'0')}</span>${esc(line)}</button>`).join('');
    $('shText').onclick=e=>{
      const btn=e.target.closest('[data-line]');
      if(!btn||window.getSelection()?.toString().trim())return;
      const i=Number(btn.dataset.line),cue=this.cues[i];
      this.range(cue?cue.a:i,cue?cue.b:i);
      this.play();
    };
    this.text(this.mode!==3);
    this.highlight(0);
  }
  highlight(i){
    this.index=i;
    const box=$('shText'),line=box.children[i];
    box.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if(line){
      line.setAttribute('aria-current','true');
      const dy=line.getBoundingClientRect().top-box.getBoundingClientRect().top;
      if(dy<0||dy+line.offsetHeight>box.clientHeight)box.scrollTop+=dy-box.clientHeight/3;
    }
    $('shPosition').textContent=line?'Фраза '+(i+1)+' из '+this.lines.length:'';
    $('shSaveLine').disabled=!line;
    if(this.speech){
      $('shPrev').disabled=i===0;
      $('shNext').disabled=i===this.end();
    }
  }
  move(direction){
    if(this.busy())return;
    if(this.speech){
      const i=this.index+direction;
      const single=this.a===this.b;
      if(single)this.range(i,i);
      else if(i<this.a||i>this.b)this.range(0,this.end());
      this.play(i,this.b);
    }else{
      this.media.currentTime=Math.max(this.a,Math.min(this.b,this.media.currentTime+5*direction));
      if(!this.playing)this.resumeAt=this.media.currentTime;
    }
  }
  toggle(){
    if(this.playing){
      const position=this.speech?this.index:this.media.currentTime;
      const count=this.rep;
      this.stop();
      this.resumeAt=position;
      this.rep=count;
      $('shPlay').textContent='▶ Продолжить';
    }else{
      const pos=this.resumeAt;
      this.play(pos??this.a,this.b,false,pos==null?1:this.rep);
    }
  }
  counter(){
    const count=+$('shCount').value;
    $('shRep').textContent=this.playing&&!this.compare&&count!==1?'Повтор '+this.rep+(count?' из '+count:''):'';
  }
  more(){
    const count=+$('shCount').value;
    return !this.compare&&(!count||this.rep<count);
  }
  selection(){
    const full=this.a===0&&this.b===this.end();
    $('shSelection').textContent=this.speech?(full?'Выбрать отрывок':this.a===this.b?'Только фраза '+(this.a+1):'Фразы '+(this.a+1)+'–'+(this.b+1)):
      clock(this.a)+' – '+clock(this.b);
    if(this.speech&&!full)$('shBounds').open=true;
    $('shFull').disabled=full;
  }
  range(a,b){
    if(this.busy())return;

    if(a<0 || b>this.end()+.01 || (this.speech ? a>b : b-a<.09) || !Number.isFinite(a+b)){
      this.message('Проверь границы фрагмента. Начало должно быть раньше конца.');
    }else{
      this.stop();
      this.a=a;this.b=b;
      this.selection();
      if(this.speech)this.highlight(a);
      else if(this.media.readyState)this.media.currentTime=a;
    }
    $('shA').value=this.a;$('shB').value=this.b;
  }
  stop(stopMine=true){
    this.generation++;
    if(this.generation>1&&$('shMessage').textContent.includes('Твоя очередь'))this.message('');
    this.resumeAt=null;this.rep=1;
    this.waiting=false;
    clearTimeout(this.delay);
    cancelAnimationFrame(this.frame);
    window.speechSynthesis?.cancel();
    this.media?.pause();
    if(stopMine)this.mine?.pause();
    this.playing=false;
    this.compare=false;this.counter();
    $('shPlay').textContent='▶ Слушать';
  }
  play(a=this.a,b=this.b,compare=false,repetition=1){
    if(this.busy())return;
    this.stop();
    this.compare=compare;this.rep=repetition;
    if(this.speech&&repetition===1&&!compare&&matchMedia('(max-width: 600px)').matches){
      const controls=$('shPlay').getBoundingClientRect();
      if(controls.top>210)$('shPlayer').scrollIntoView({block:'start'});
    }
    this.playing=true;
    $('shPlay').textContent='Ⅱ Пауза';this.counter();
    if(this.speech)this.speak(a,b);
    else{
      this.until=b;
      this.media.currentTime=a;
      this.media.playbackRate=this.rate;
      const gen=this.generation;
      this.media.play().catch(()=>{
        if(gen!==this.generation)return;
        this.stop();this.message('Не удалось воспроизвести выпуск. Открой оригинал или выбери другой материал.');
      });
    }
  }
  speak(i,b){
    this.counter();
    const gen=this.generation;
    if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){
      this.stop();this.message('Синтез речи недоступен. Выбери в фильтрах аудио или видео VOA.');return;
    }
    const u=this.utterance=new SpeechSynthesisUtterance(this.lines[i]);
    const voices=window.SM_voices?.(this.lang)||[];
    const voice=voices[this.item.level[0]==='A'&&i%2&&voices.length>1?1:0];
    if(voice)u.voice=SM_voice(null,this.lang,voice.voiceURI);
    u.lang=this.lang;u.rate=this.rate;
    const started=performance.now();
    u.onstart=()=>{
      if(this.generation!==gen)return;
      this.highlight(i); this.activity('listen');
    };
    u.onend=()=>{
      if(this.generation!==gen)return;
      const wait=$('shGap').checked&&!this.compare?Math.max(1200,performance.now()-started+300):180;
      if($('shGap').checked&&!this.compare)this.message('Твоя очередь. Повтори вслух.');
      this.delay=setTimeout(()=>{
        if(this.generation!==gen)return;
        if($('shGap').checked&&!this.compare)this.message('');
        if(this.more()){this.rep++;this.speak(i,b)}
        else if(i<b){this.rep=1;this.speak(i+1,b)}
        else this.done();
      },wait);
    };
    u.onerror=()=>{
      if(this.generation!==gen)return;
      this.stop();this.message('Голос недоступен. Проверь настройки речи или выбери запись VOA.');
    };
    speechSynthesis.speak(u);
  }
  done(){
    const compare=this.compare,repeat=!this.speech&&this.more(),rep=this.rep;
    this.stop();
    if(compare)this.mine.play().catch(()=>{if(!this.dead)$('shRecHint').textContent='Нажми ▶ в своей записи, чтобы продолжить сравнение.'});
    else if(this.cycle?.())this.delay=setTimeout(()=>this.play(),1400);
    else if(repeat)this.delay=setTimeout(()=>this.play(this.a,this.b,false,rep+1),240);
  }
  bindMedia(){
    const m=this.media;
    this.message('В RSS нет текста с таймкодами. Можно подключить свои субтитры.');
    $('markA').onclick=()=>{
      const a=+m.currentTime.toFixed(1);
      if(a>=this.end()||this.busy())return;
      this.a=a;this.b=this.end();this.until=this.b;
      $('shA').value=a;$('shB').value=this.b;
      this.selection();this.message('В конце отрывка нажми «Конец здесь».');
    };
    $('markB').onclick=()=>{
      const b=+m.currentTime.toFixed(1);
      this.range(this.a,b);
      if(this.b===b){this.message('Границы сохранены. Выбери число повторов и нажми «Слушать».')}
    };
    $('subFile').onchange=async e=>{
      const f=e.target.files[0];
      if(!f)return;
      try{
        if(f.size>512000)throw Error();
        const cues=ShadowLibrary.subtitles(await f.text()).filter(c=>c.b<=this.end()+1);
        if(this.dead)return;
        if(!cues.length||cues.length>2500)throw Error();
        this.cues=cues;this.lines=cues.map(c=>c.line);
        this.renderLines();this.message('Текст загружен только на этом устройстве.');
      }catch{if(!this.dead)this.message('Не удалось прочитать таймкоды. Проверь файл VTT или SRT до 500 КБ.')}
    };
    m.onloadedmetadata=()=>{
      if(!Number.isFinite(m.duration))return;
      const full=this.b===this.end();
      this.duration=Math.ceil(m.duration*10)/10;
      if(full||this.b>this.duration)this.b=this.duration;
      if(this.a>=this.b)this.a=0;
      $('shA').value=this.a;$('shB').value=this.b;
      if(full&&this.playing)this.until=this.b;
      this.selection();
    };
    const tick=()=>{
      if(m.paused||this.dead)return;
      const t=m.currentTime;
      if(this.cues.length){
        const i=this.cues.findIndex(c=>t>=c.a&&t<c.b);
        if(i!==this.index)this.highlight(i);
      }
      if(t>=this.until){
        this.mediaEnd();return;
      }
      this.frame=requestAnimationFrame(tick);
    };
    m.onplay=()=>{
      if(this.busy()){m.pause();return}
      if(!this.playing||this.waiting){
        this.stopNativeDelay();
        this.until=this.b;
        if(m.currentTime<this.a||m.currentTime>=this.b)m.currentTime=this.a;
        this.playing=true;
      }
      this.mine.pause();
      $('shPlay').textContent='Ⅱ Пауза';this.counter();
    };
    m.onplaying=()=>{
      this.activity('listen');
      cancelAnimationFrame(this.frame);
      tick();
    };
    m.onpause=()=>{
      if(!m.ended&&m.paused&&!this.waiting){
        if(this.playing)this.resumeAt=m.currentTime;
        this.playing=false;this.compare=false;this.counter();$('shPlay').textContent=this.resumeAt?'▶ Продолжить':'▶ Слушать';
      }
    };
    m.onended=()=>this.mediaEnd();
    m.onerror=()=>{this.stop();this.message('Запись недоступна. Открой оригинал по ссылке у названия.')};
  }
  stopNativeDelay(){clearTimeout(this.delay);this.waiting=false}
  mediaEnd(){
    if(!this.playing||this.waiting)return;
    if($('shGap').checked&&!this.compare){
      this.waiting=true;
      this.media.pause();
      this.message('Твоя очередь. Повтори отрывок вслух.');
      this.delay=setTimeout(()=>{
        this.waiting=false;this.message('');this.done();
      },Math.min(15000,(this.b-this.a)*1000/this.rate+500));
    }else this.done();
  }
  busy(){return ['requesting','recording','stopping'].includes(this.capture?.state)}
  clearTake(){
    this.mine.pause();
    this.mine.removeAttribute('src');
    this.mine.hidden=true;
    for(const take of this.takes)URL.revokeObjectURL(take.url);
    this.takes=[];
    $('shTakes').hidden=true;
    this.url=null;
    $('shCompare').disabled=true;
    $('shCurve').hidden=true;
    $('shRecHint').textContent='Запись остаётся в этой вкладке. При смене материала она удаляется.';
  }
  record(){
    if(this.capture?.state==='recording'){this.capture.stop();return}
    if(this.capture?.state==='requesting'){this.capture.cancel();this.micState({state:'idle'});return}
    if(this.busy())return;
    this.stop();
    this.capture?.cancel();
    this.capture=new SMChatRecorder.Capture({kind:'audio',onState:s=>this.micState(s)});
    this.requested={a:this.a,b:this.b};
    this.capture.start();
  }
  micState(s){
    const btn=$('shMic'),hint=$('shRecHint');
    btn.textContent=({requesting:'Отменить',recording:'■ Стоп · '+clock(s.seconds),stopping:'Сохраняю…'})[s.state]||
      (this.mode===5?'Записать ответ':'Записать себя');
    $('shMode').disabled=this.busy();
    $('shTakes').disabled=this.busy();
    $('shMine').hidden=this.busy()||!this.url;
    $('shPlay').disabled=this.busy();
    $('shCompare').disabled=this.busy()||!this.url;
    if(s.state==='requesting')hint.textContent='Разреши доступ к микрофону.';
    if(s.state==='idle')hint.textContent='Запись отменена.';
    if(s.state==='recording'){
      if(s.seconds===0){this.activity('mic')}
      hint.textContent='Идёт запись. До 5 минут.';
    }
    if(s.state==='error')hint.textContent=s.error;
    if(s.state==='preview'){
      this.takes.unshift({...this.requested,n:++this.takeNumber,url:URL.createObjectURL(s.blob),duration:s.duration,blob:s.blob});
      if(this.takes.length>3)URL.revokeObjectURL(this.takes.pop().url);
      $('shTakes').innerHTML=this.takes.map((t,i)=>`<option value="${i}">Попытка ${t.n} · ${clock(t.duration)}</option>`).join('');
      $('shTakes').hidden=this.takes.length===1;
      this.useTake(this.takes[0]);
      this.activity('record');
    }
  }
  useTake(take){
    this.stop();this.take=take;this.url=take.url;
    this.mine.src=this.url;this.mine.hidden=false;
    $('shCompare').disabled=false;
    $('shCurve').hidden=true;
    $('shRecHint').textContent='Запись '+clock(take.duration)+'. В этой вкладке доступны три последние попытки до смены материала.';
    if(take.duration>=.5&&take.duration<=30)this.curve(take.blob,this.url);
  }
  async curve(blob,url){
    try{
      const track=await VL.analyse(blob);
      if(this.dead||this.url!==url)return;
      if(track.voiced<.12){$('shRecHint').textContent='Мало различимой речи для графика. Проверь запись и попробуй ещё раз.';return}
      const canvas=$('shCurve');
      canvas.hidden=false;
      VL.draw(canvas,null,track);
      $('shRecHint').textContent='Линия показывает высоту твоего голоса, заливка — громкость. Сравни ритм и ударения на слух.';
    }catch{/* The recording can still be played without AudioContext. */}
  }
  pause(){
    this.stop();
    if(this.busy())this.record();
  }
  destroy(){
    this.dead=true;
    this.stop();
    this.capture?.cancel();
    this.clearTake();
    $('shMode').disabled=false;
    $('shMic').textContent='Записать себя';$('shTakes').disabled=false;
    this.mine.onplay=null;
    if(this.media){
      for(const name of ['onloadedmetadata','onplay','onplaying','onpause','onended','onerror'])this.media[name]=null;
      this.media.removeAttribute('src');this.media.load();
    }
  }
}
window.ShadowPlayer=Player;
})();
