/* Playback owns its callbacks and the microphone for one material at a time. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=SMUI.esc;
const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const rates=[.5,.65,.75,.85,1,1.15,1.25,1.5];
class Player {
  constructor(item,activity,saveWord,userId){
    this.saveWord=saveWord;
    this.item=item;
    this.activity=activity;
    this.speech=item.kind==='speech';
    this.youtube=!!item.yt;
    this.film=this.youtube||item.kind==='lesson'||item.kind==='video';
    this.playLabel=this.film?'▶ Смотреть':'▶ Слушать';
    this.generation=0;
    this.lines=item.lines;
    this.cues=[];
    this.index=0;this.rep=1;
    this.mode=0;
    this.a=0; this.b=item.seconds;
    this.rate=({A1:.75,A2:.85})[item.level]||1;
    const tag=this.film?'video':'audio';
    if(this.youtube&&this.rate===.85)this.rate=.75;
    $('shPlayer').after($('shRecord'));
    $('shPlayer').innerHTML=`
      <p id="shQuestion" lang="en" hidden>${esc(item.prompt)}</p>
      <div id="shOriginal">
        ${this.youtube?`<div id="shScreen">
          <button id="shPoster" aria-label="Смотреть видео в Shadowing"><img src="${esc(item.poster)}" alt="">
            <span aria-hidden="true">▶</span></button>
          <iframe hidden id="shFrame" title="${esc(item.title)} · YouTube"
          referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>
          <div class="sh-cc"><span id="shCC">Субтитры EN · кнопка CC в видео</span>
          <label>Текст<select id="shSize" aria-label="Размер субтитров YouTube"><option value="0">Обычный</option><option value="1" selected>Крупный</option><option value="2">Очень крупный</option></select></label></div>
          <small id="shExternalNote">При запуске подключится плеер YouTube. Он может использовать cookie.</small>
          <div id="shAlternative"><div id="shUnavailable" hidden role="status"><span id="shVideoError"></span></div>
          <button id="shBackup">Видео без YouTube</button></div>`:this.speech?'':`
          ${item.wave?`<div class="sh-wave" aria-hidden="true"><div id="shBars">${item.wave.map(h=>`<i style="height:${h}%"></i>`).join('')}</div></div>`:''}
          <${tag} id="shMedia" controls playsinline preload="${item.captions?'metadata':'none'}" aria-label="Образец"
          ${item.poster?'poster="'+esc(item.poster)+'"':''} src="${esc(item.url)}"></${tag}>`}
        ${this.speech||item.captions?'':ShadowPhrases.scriptPanel(item)}
        <strong id="shTurn" role="status" hidden>Твоя очередь · повтори вслух</strong>
        ${ShadowTutor.markup()}
        <div id="shDrills" hidden>
          <button id="shTriple">Эту фразу × 3</button>
          <button id="shSeries" aria-pressed="false">Все фразы с паузами</button>
          <button id="shStepCue">Следующая →</button>
        </div>
        ${this.speech?'':ShadowPhrases.panel()}
        <div class="sh-row transport">
          <button id="shPrev" aria-label="Назад">${this.speech?'← Назад':'−5 с'}</button>
          <button id="shPlay" class="dark">${this.playLabel}</button>
          <button id="shNext" aria-label="Вперёд">${this.speech?'Дальше →':'+5 с'}</button>
          <button id="shOnce">${this.speech?'↻ Ещё раз':'↻ С начала'}</button>
          ${this.speech?'':'<button id="shLast">Последние 5 с × 3</button>'}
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
            <strong id="shSelection"></strong><button id="shStep" hidden>Следующий отрывок →</button><button id="shFull">Целиком</button></div>
          <details><summary>Точное время и субтитры</summary><div class="sh-row bounds">
            <label>От, с<input id="shA" type="number" step=".1" min="0"></label>
            <label>До, с<input id="shB" type="number" step=".1" min="0.1"></label></div>
          <label class="sh-sub">Свои субтитры VTT или SRT<input type="file" id="subFile" accept=".srt,.vtt"></label></details>`}
        ${this.speech?'':ShadowPhrases.editor()}
        <small id="shMessage" role="status"></small>
        ${item.tip?`<details id="shListeningTip"><summary>На что обратить внимание</summary><p>${esc(item.tip)}</p></details>`:''}
        <section id="shTranscript" aria-label="Текст записи">
          <div id="shReadBar" class="sh-row" hidden>
            <strong id="shTranscriptTitle">Реплики</strong>
            <div id="shFindRow" class="sh-row" hidden>
              <input id="shFind" type="search" autocomplete="off" maxlength="100" placeholder="Найти реплику" aria-label="Найти слово, реплику или спикера">
              <small id="shMatches" role="status"></small>
              <button id="shFindReset" hidden>Все</button>
            </div>
            <button id="shLarge" type="button" aria-pressed="false" title="Увеличить текст" aria-label="Крупный текст">Aa</button>
          </div>
          <div id="shText" lang="en" aria-label="Выбери реплику для повтора"></div>
          <span id="shCaption" hidden></span>
        </section>
        <div id="shFocus" class="sh-row"><span id="shPosition"></span><button id="shSaveLine">В словарь</button></div>
      </div>`;
    this.media=this.youtube?new ShadowYouTube(item,$('shFrame')):$('shMedia');
    if(item.kind==='lesson'&&item.licence){
      this.media.classList.add('sh-extract');
      if(item.licence==='VOA')this.media.style.setProperty('--clip-ratio','2.59');
      else this.media.classList.add('sh-portrait');
    }
    if(this.youtube){
      $('shSize').onchange=e=>this.media.captionSize(+e.target.value);
      $('shPoster').onclick=()=>this.toggle();
      this.media.onconnect=()=>{
        $('shPoster').hidden=true;$('shFrame').hidden=false;$('shExternalNote').hidden=true;
      };
      if(location.protocol==='file:'){
        $('shExternalNote').textContent='Для видео откроется этот же урок на сайте English with Asya.';
      }
      $('shBackup').onclick=()=>this.backup?.();
      this.media.onrate=(rate,options)=>{
        if(options)$('shRate').innerHTML=options.map(r=>`<option value="${r}">${r}×</option>`).join('');
        $('shRate').value=rate;this.rate=rate;
      };
      this.media.onblocked=()=>{this.sourceFailed();this.message('Нажми ▶ внутри видео, чтобы продолжить.')};
    }
    if(this.media){
      const media=this.youtube?$('shScreen'):$('shMedia');
      media.after($('shTranscript'));
      if($('shScriptBox'))$('shTranscript').after($('shScriptBox'));
      $('shReadBar').append($('shHide'));
      this.lab=new ShadowPhrases.Lab(this,userId);
    }
    const large=$('shLarge');
    large.onclick=()=>{
      const on=$('shText').classList.toggle('sh-large');
      large.setAttribute('aria-pressed',String(on));
      this.highlight(this.index);
    };
    if(this.speech){
      for(const id of ['shA','shB']) $(id).innerHTML=this.lines.map((_,i)=>`<option value="${i}">${i+1}</option>`).join('');
      this.b=this.lines.length-1;
      this.lang='en-'+item.accent;
      this.message('Нажми на строку, чтобы отработать её отдельно.');
      window.SM_voicesReady?.().then(()=>{
        if(!this.dead && !SM_voices(this.lang).length) this.message('Голос для этого акцента не найден. Звучание зависит от голосов браузера.');
      });
    }else{
      this.bindMedia();
      if(item.captions)this.loadCaptions(fetch(item.captions).then(res=>{if(!res.ok)throw Error();return res.text()}),true);
    }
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
      saveWord(selected||this.lines[this.index]||'',selected?'':this.lab?.meaning||'');
    };
    $('shTriple').onclick=()=>this.practiceLine(this.index<0?Math.max(0,this.nextCue()):this.index,3);
    $('shStepCue').onclick=()=>this.practiceLine(this.nextCue());
    $('shSeries').onclick=()=>{
      if(this.busy())return;
      if(this.series){this.stop();this.seriesState(false);return}
      this.switchMode?.(1);
      $('shCount').value='1';
      this.practiceLine(0,1,true);
    };
    this.renderLines();
    this.mine=$('shMine');
    this.input=new ShadowRecording.Input(userId);
    this.mine.onplay=()=>{
      if(this.busy()){this.mine.pause();return}
      this.stop(false);this.activity('replay');this.playError='';this.soundNote();
    };
    this.mine.onpause=this.mine.onended=this.mine.onvolumechange=()=>this.soundNote();
    this.mine.onerror=()=>{
      if(!this.take||!this.mine.error)return;
      if(this.take.preview&&!this.take.original){
        this.take.original=true;
        URL.revokeObjectURL(this.url);
        this.mine.src=this.url=this.take.url=URL.createObjectURL(this.take.blob);
        this.playError='Попробуй ещё раз. Включу исходную запись.';
      }else this.playError='Браузер не смог воспроизвести эту запись. Запиши ещё раз.';
      this.soundNote();
    };
    $('shEnableAudio').onclick=()=>{
      this.mine.muted=false;
      if(!this.mine.volume)this.mine.volume=1;
      this.listenMine(true);
    };
    $('shListenMine').onclick=()=>{
      if(!this.mine.paused)this.mine.pause();
      else this.listenMine(false);
    };
    $('shMic').onclick=()=>this.record();
    $('shCompare').onclick=()=>this.play(this.take.a,this.take.b,true);
    this.takes=[];this.takeNumber=0;
    this.tutor=new ShadowTutor.Tutor(this,userId);
    this.tutor.follow(this.lab?.index??0);
    $('shTakes').onchange=e=>this.useTake(this.takes[+e.target.value]);
    this.clearTake();
    if(this.lab?.local.length)this.useCaptions(this.lab.local,'personal');
  }
  seriesState(on){
    this.series=on;
    $('shSeries').setAttribute('aria-pressed',String(on));
    $('shSeries').textContent=on?'Остановить серию':'Все фразы с паузами';
  }
  nextCue(){
    return this.index>=0?this.index+1:this.cues.findIndex(c=>c.a>this.media.currentTime);
  }
  practiceLine(i,count,series=false,rate){
    const cue=this.cues[i];
    if(!cue||this.busy())return;
    this.range(cue.a,Math.min(this.end(),cue.b));
    if(count)$('shCount').value=String(count);
    this.seriesState(series);
    if(series)$('shGap').checked=true;
    this.play(this.a,this.b,false,1,rate);
  }
  message(t){
    const turn=!!this.cues.length&&t.includes('Твоя очередь');
    $('shTurn').hidden=!turn;
    $('shMessage').textContent=turn?'':t;
  }
  end(){return this.speech?this.lines.length-1:this.duration||this.item.seconds}
  setMode(mode,autoClip=true){
    this.stop();
    this.seriesState(false);
    this.mode=mode;
    this.tutor.dock();
    const lang=$('shAnalysis').querySelector('select');
    if(lang)lang.hidden=!this.speech&&mode!==5;
    $('shGap').checked=mode===1;
    // In repeat mode start with one utterance or a short clip instead of a whole interview.
    if(autoClip&&mode===4&&this.cues.length&&this.a===0&&this.b===this.end()){
      const c=this.cues[this.index]||this.cues[0];
      this.range(c.a,c.b);
    }
    if(autoClip&&mode===1&&this.media&&this.a===0&&this.b===this.end()){
      const at=Math.min(this.media.currentTime||0,Math.max(0,this.end()-5));
      const cue=this.cues.find(c=>c.b>at);
      if(cue)this.range(cue.a,cue.b);
      else this.range(at,Math.min(at+5,this.end()));
    }
    $('shQuestion').hidden=mode!==5;
    $('shOriginal').hidden=mode===5;
    this.text(mode!==3&&mode!==5);
    $('shCompare').hidden=mode===5;
    $('shRecord').classList.toggle('featured',mode>=4);
    $('shMic').textContent=mode===5?'Записать ответ':'Записать себя';
    if(this.youtube){
      $('shCC').textContent=mode===3?'Скрой субтитры кнопкой CC в видео':'Английские субтитры · CC в видео, если доступны';
    }
    if(this.media&&this.cues.length)this.message("Нажми на строку, чтобы повторить её отдельно.");
    if(this.media&&!this.cues.length){
      if(this.youtube||this.item.captions){
        this.message(mode===1?'Чтобы повторить услышанное с паузами, нажми «Последние 5 с × 3».':'');
        return;
      }
      this.message(mode===1?'Отметь начало и конец фразы. После неё оставлю паузу для ответа.':
        mode===2?'Добавь файл VTT или SRT либо выбери в библиотеке формат «С текстом по фразам».':
        'В RSS нет текста с таймкодами. Можно подключить свои субтитры.');
    }
  }
  text(visible){
    const has=this.lines.length>0;
    $('shText').hidden=!visible||!has;
    $('shFindRow').hidden=!visible||!this.cues.length;
    $('shReadBar').hidden=!this.cues.length;
    $('shLarge').hidden=!visible;
    if($('shScriptBox'))$('shScriptBox').hidden=!visible||!!this.cues.length;
    if(this.track)this.track.mode=visible?'hidden':'disabled';
    this.lab?.show(visible);
    this.tutor?.update();
    if($('shListeningTip'))$('shListeningTip').hidden=!visible;
    $('shDrills').hidden=!this.cues.length;
    if(this.cues.length){
      // Keep the time-based shortcut under precise controls for captioned lessons.
      if($('shLast').parentElement.classList.contains('transport')&&!this.youtube&&this.item.captions)$('subFile').closest('details').append($('shLast'));
    }
    $('shSaveLine').hidden=!visible||!has;
    $('shHide').hidden=!has;
    $('shHide').textContent=this.cues.length?(visible?'Скрыть субтитры':'Субтитры'):(visible?'Скрыть текст':'Показать текст');
    $('shHide').setAttribute('aria-expanded',String(visible&&has));
    if(visible&&this.cues.length)this.followLine();
  }
  renderLines(){
    const find=$('shFind'),box=$('shText');
    find.value='';
    $('shMatches').textContent='';
    $('shFindReset').hidden=true;
    find.oninput=()=>{
      const query=find.value.toLowerCase().trim().replace(/’/g,"'");
      let matches=0;
      for(const b of box.children){
        const line=this.lines[+b.dataset.line].toLowerCase().replace(/’/g,"'");
        b.hidden=!line.includes(query)&&!this.cues[+b.dataset.line]?.speaker?.toLowerCase().includes(query);
        if(!b.hidden)matches++;
      }
      $('shMatches').textContent=query?(matches?'Найдено · '+matches:'Такой фразы нет'):'';
      $('shFindReset').hidden=!query;
      box.scrollTop=0;
      if(!query)this.highlight(this.index);
    };
    $('shFindReset').onclick=()=>{find.value='';find.oninput()};
    const names=[...new Set(this.cues.map(c=>c.speaker).filter(Boolean))];
    $('shTranscriptTitle').textContent=names.length>1?'Диалог':'Реплики';
    box.classList.toggle('sh-dialogue',!!names.length);
    box.innerHTML=this.lines.map((line,i)=>{
      const c=this.cues[i],name=c?.speaker;
      const who=name?`<b class="sh-who" data-voice="${names.indexOf(name)%3}">${esc(name)}</b>`:'';
      const time=c?clock(c.a):String(i+1).padStart(2,'0');
      return `<button data-line="${i}" type="button"><span>${who}${time}</span><em>${esc(line)}</em></button>`;
    }).join('');
    box.scrollTop=0;
    $('shText').onclick=e=>{
      const btn=e.target.closest('[data-line]');
      if(!btn||this.busy()||window.getSelection()?.toString().trim())return;
      const i=Number(btn.dataset.line),cue=this.cues[i];
      this.range(cue?cue.a:i,cue?cue.b:i);
      this.play();
    };
    this.text(this.mode!==3&&this.mode!==5);
    this.highlight(0);
  }
  followLine(){
    const box=$('shText'),line=box.children[this.index];
    if(!line||line.hidden||box.hidden||!box.clientHeight)return;
    const dy=line.getBoundingClientRect().top-box.getBoundingClientRect().top;
    if(dy<0||dy+line.offsetHeight>box.clientHeight-16)
      box.scrollTop+=dy-Math.max(0,(box.clientHeight-line.offsetHeight)/2);
  }
  highlight(i){
    this.index=i;
    this.lab?.display(i);
    this.tutor?.follow(this.lab?.index??0);
    $('shStepCue').disabled=!this.cues[this.nextCue()];
    $('shTriple').disabled=i<0&&this.nextCue()<0;
    $('shTriple').textContent=i<0?'Следующую × 3':'Эту фразу × 3';
    const box=$('shText'),line=box.children[i];
    // The active subtitle lives in its row. Do not duplicate the text above the dialogue.
    $('shCaption')?.removeAttribute('id');
    const active=this.cues[i]?line.querySelector('em'):box.nextElementSibling;
    active.id='shCaption';
    box.querySelector('[aria-current]')?.removeAttribute('aria-current');
    if(line){
      line.setAttribute('aria-current','true');
      this.followLine();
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
      const position=this.speech?this.index:this.waiting||this.media.currentTime>=this.b?this.a:this.media.currentTime;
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
    const number=this.cues.findIndex(c=>Math.abs(c.a-this.a)<.01&&Math.abs(c.b-this.b)<.01);
    $('shSelection').textContent=this.speech?(full?'Выбрать отрывок':this.a===this.b?'Только фраза '+(this.a+1):'Фразы '+(this.a+1)+'–'+(this.b+1)):
      number>=0?'Фраза '+(number+1)+' из '+this.cues.length:clock(this.a)+' – '+clock(this.b);
    if(this.speech&&!full)$('shBounds').open=true;
    $('shFull').disabled=full;
    if(this.media){
      $('shStep').hidden=number>=0||full||this.b>=this.end()-.1;
      $('shOnce').textContent=full?'↻ С начала':'↻ Повторить';
    }
  }
  range(a,b,fromTutor=false){
    if(this.busy())return;

    if(a<0 || b>this.end()+.01 || (this.speech ? a>b : b-a<.09) || !Number.isFinite(a+b)){
      this.message('Проверь границы фрагмента. Начало должно быть раньше конца.');
    }else{
      this.stop();
      this.seriesState(false);
      if(!fromTutor)this.tutor?.reset();
      this.a=a;this.b=b;
      this.selection();
      if(this.speech)this.highlight(a);
      else{
        if(this.media.readyState||a||this.youtube)this.media.currentTime=a;
        if(this.cues.length)this.highlight(this.cueAt(a));
      }
    }
    $('shA').value=this.a;$('shB').value=this.b;
  }
  stop(stopMine=true){
    ShadowReview.stop();
    this.generation++;
    if(this.generation>1&&(!$('shTurn').hidden||$('shMessage').textContent.includes('Твоя очередь')))this.message('');
    this.resumeAt=null;this.rep=1;this.startAt=null;
    this.waiting=false;this.betweenLoops=false;
    clearTimeout(this.delay);
    cancelAnimationFrame(this.frame);
    window.speechSynthesis?.cancel();
    this.media?.pause();
    if(stopMine)this.mine?.pause();
    this.playing=false;
    this.tutor?.syncLoop();
    this.compare=false;this.counter();
    $('shPlay').textContent=this.playLabel;
  }
  play(a=this.a,b=this.b,compare=false,repetition=1,rate=this.rate){
    if(this.busy())return;
    this.stop();
    ShadowReview.dismiss();
    if(this.youtube&&location.protocol==='file:'){
      const site=new URL('https://english-with-asya.com/shadowing.html');
      site.searchParams.set('item',this.item.id);
      const hw=new URLSearchParams(location.search).get('hw');
      if(hw&&/^[a-f0-9-]{36}$/i.test(hw))site.searchParams.set('hw',hw);
      location.assign(site.href);
      return;
    }
    this.compare=compare;this.rep=repetition;
    if(this.media&&this.cues.length&&repetition===1&&!compare&&(!this.series||this.index===0)&&matchMedia('(max-width: 600px)').matches&&
        ($('shDrills').getBoundingClientRect().bottom>window.innerHeight||$('shPlayer').getBoundingClientRect().top<0))$('shPlayer').scrollIntoView({block:'start'});
    if(this.speech&&repetition===1&&!compare&&matchMedia('(max-width: 600px)').matches){
      const controls=$('shPlay').getBoundingClientRect();
      if(controls.top>210)$('shPlayer').scrollIntoView({block:'start'});
    }
    this.playing=true;
    this.tutor?.syncLoop();
    $('shPlay').textContent='Ⅱ Пауза';this.counter();
    if(this.speech)this.speak(a,b);
    else{
      this.until=b;
      if(!this.youtube&&!this.media.readyState)this.startAt=a;
      this.media.currentTime=a;
      this.media.playbackRate=rate;
      const gen=this.generation;
      this.media.play().catch(()=>{
        if(gen!==this.generation)return;
        this.sourceFailed();this.message('Не удалось воспроизвести выпуск. Открой оригинал или выбери другой материал.');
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
    if(compare)this.listenMine(true);
    else if(this.cycle?.())this.delay=setTimeout(()=>this.play(),1400);
    else if(repeat){
      this.betweenLoops=true;this.tutor.syncLoop();
      this.delay=setTimeout(()=>this.play(this.a,this.b,false,rep+1),240);
    }
    else if(this.series){
      const next=this.cues.findIndex(c=>c.a>=this.b-.002&&c.b>this.b);
      if(next<0){this.seriesState(false);this.message('Все фразы пройдены. Выбери трудную строку или запиши себя.')}
      else this.practiceLine(next,null,true);
    }
  }
  cueAt(t){
    const last=this.cues.at(-1);
    if(last&&t>=last.b&&t-last.b<.15)return this.cues.length-1;
    return this.cues.findIndex(c=>t>=c.a&&t<c.b);
  }
  async loadCaptions(content,bundled=false){
    const id=this.captionId=(this.captionId||0)+1;
    try{
      const cues=ShadowLibrary.subtitles(await content,!bundled).filter(c=>c.b<=this.end()+1);
      const turns=this.item.turns;
      if(bundled&&turns?.length===cues.length)cues.forEach((cue,i)=>cue.speaker=turns[i]);
      if(this.dead||id!==this.captionId)return;
      if(!cues.length||cues.length>2500)throw Error();
      if(!bundled){this.stop();this.range(0,this.end())}
      this.useCaptions(cues,!bundled?'file':this.item.rss?'auto':'lesson');
    }catch{
      if(!this.dead&&id===this.captionId){
        this.message(bundled?'Субтитры не загрузились. Проверь соединение.':'Не удалось прочитать таймкоды. Проверь файл VTT или SRT до 500 КБ.');
        if($('shScriptNote'))$('shScriptNote').textContent=$('shMessage').textContent;
      }
    }
  }
  useCaptions(cues,source){
      this.tutor?.reset();
      this.captionSource=source;
      this.cues=cues;this.lines=cues.map(c=>c.line);
      if(cues.length&&$('shScriptTools'))$('shScriptTools').open=false;
      this.seriesState(false);
      this.renderLines();
      this.selection();
      this.highlight(this.cueAt(this.media.currentTime));
      this.onCaptions?.();
      this.message(source==='lesson'?'Нажми на реплику, чтобы услышать её в оригинале.':
        source==='auto'?'Автосубтитры VOA. Возможны ошибки в тексте и границах фраз.':
        source==='personal'?'Мои субтитры · только в этом браузере.':'Текст загружен только на этом устройстве.');
      if(!this.youtube&&this.film&&window.VTTCue){
        const m=this.media;
        this.track??=m.addTextTrack('captions','English','en');
        const track=this.track;
        track.mode='hidden';
        for(const old of Array.from(track.cues||[]))track.removeCue(old);
        for(const c of cues)track.addCue(new VTTCue(c.a,c.b,c.line));
        const fullscreen=()=>{
          if(this.dead)return;
          track.mode=$('shText').hidden?'disabled':(document.fullscreenElement===m||m.webkitDisplayingFullscreen?'showing':'hidden');
        };
        m.onwebkitbeginfullscreen=m.onwebkitendfullscreen=fullscreen;
        this.fullscreen?.abort();
        this.fullscreen=new AbortController();
        document.addEventListener('fullscreenchange',fullscreen,{signal:this.fullscreen.signal});
        fullscreen();
      }
  }
  recent(seconds,count){
    if(this.busy())return;
    const end=Math.min(this.end(),this.media.currentTime||0);
    const b=end<.5?Math.min(seconds,this.end()):end;
    this.range(Math.max(0,b-seconds),b);
    $('shCount').value=String(count);
    this.message('Повтори за спикером. Границы можно изменить в «Точное время и субтитры».');
    this.play();
  }
  bindMedia(){
    const m=this.media;
    $('shLast').onclick=()=>this.recent(5,3);
    $('shStep').onclick=()=>{
      if(this.busy())return;
      const c=this.cues.find(c=>c.a>=this.b-.002&&c.b>this.b);
      const end=Math.min(this.end(),this.b*2-this.a);
      if(c)this.range(c.a,c.b);
      else if(end-this.b>=.1)this.range(this.b,end);
      else return;
      this.play();
    };
    this.message('В RSS нет текста с таймкодами. Можно подключить свои субтитры.');
    $('markA').onclick=()=>{
      const a=+m.currentTime.toFixed(1);
      if(a>=this.end()||this.busy())return;
      this.tutor.reset();
      this.a=a;this.b=this.end();this.until=this.b;
      $('shA').value=a;$('shB').value=this.b;
      this.selection();this.message('В конце отрывка нажми «Конец здесь».');
    };
    $('markB').onclick=()=>{
      const b=+m.currentTime.toFixed(1);
      this.range(this.a,b);
      if(this.b===b){this.message('Границы сохранены. Выбери число повторов и нажми ▶.')}
    };
    $('subFile').onchange=e=>{
      const f=e.target.files[0];
      if(!f)return;
      e.target.value='';
      if(f.size>512000){
        this.message('Выбери файл до 500 КБ.');
        if($('shScriptNote'))$('shScriptNote').textContent=$('shMessage').textContent;
        return;
      }
      this.loadCaptions(f.text());
    };
    const bars=$('shBars');
    const progress=()=>{
      if(!bars)return;
      const n=Math.round(64*m.currentTime/this.end());
      if(n!==this.barPosition){
        this.barPosition=n;
        Array.from(bars.children).forEach((bar,i)=>bar.classList.toggle('played',i<n));
      }
    };
    m.onseeked=()=>{if(!this.dead){progress();if(this.cues.length)this.highlight(this.cueAt(m.currentTime))}};
    m.onloadedmetadata=()=>{
      if(!Number.isFinite(m.duration))return;
      const full=this.b===this.end();
      this.duration=Math.ceil(m.duration*10)/10;
      if(full||this.b>this.duration)this.b=this.duration;
      if(this.a>=this.b)this.a=0;
      $('shA').value=this.a;$('shB').value=this.b;
      if(full&&this.playing)this.until=this.b;
      if(this.playing&&this.startAt!=null){
        m.currentTime=Math.min(this.startAt,this.duration);
        this.startAt=null;
      }
      this.selection();
    };
    const tick=()=>{
      if(m.paused||this.dead)return;
      const t=m.currentTime;
      progress();
      if(t>=this.until){this.mediaEnd();return}
      if(this.cues.length){
        const i=this.cueAt(t);
        if(i!==this.index)this.highlight(i);
      }
      this.frame=requestAnimationFrame(tick);
    };
    m.onplay=()=>{
      if(this.dead||m.paused)return;
      if(this.youtube&&!this.mine.paused&&!this.playing&&m.player?.getPlayerState?.()!==1){m.pause();return}
      ShadowReview.dismiss();
      if(this.busy()||document.hidden||$('shOriginal').closest('[hidden]')){m.pause();return}
      if(this.youtube)$('shUnavailable').hidden=true;
      if(!this.playing||this.waiting){
        if(this.cues.length&&matchMedia('(max-width: 600px)').matches&&$('shDrills').getBoundingClientRect().bottom>window.innerHeight)
          $('shPlayer').scrollIntoView({block:'start'});
        this.stopNativeDelay();this.message('');
        this.until=this.b;
        if(m.currentTime<this.a||m.currentTime>=this.b)m.currentTime=this.a;
        this.playing=true;
      }
      this.mine.pause();
      $('shPlay').textContent='Ⅱ Пауза';this.counter();
    };
    m.onplaying=()=>{
      if(!this.playing||m.paused)return;
      this.activity('listen');
      cancelAnimationFrame(this.frame);
      tick();
    };
    m.onpause=()=>{
      if(!m.ended&&m.paused&&!this.waiting){
        if(this.playing)this.resumeAt=m.currentTime;
        this.playing=false;this.compare=false;this.counter();$('shPlay').textContent=this.resumeAt?'▶ Продолжить':this.playLabel;
      }
    };
    m.onended=()=>this.mediaEnd();
    m.onerror=code=>{
      this.sourceFailed();
      if(this.youtube){
        $('shVideoError').textContent=code===153?'YouTube не получил адрес платформы. Можно продолжить здесь с другим видео.':
          code===100?'Это видео больше недоступно. Выбери другой урок.':
          code===101||code===150?'YouTube остановил показ. Если видишь запрос на вход, выбери другой материал ниже. Повторно входить не нужно.':
          'YouTube не запустился. Можно выбрать другой материал с субтитрами здесь.';
        $('shUnavailable').hidden=false;
      }
      else this.message('Не удалось загрузить запись. Проверь соединение или выбери другой материал в библиотеке.');
    };
  }
  stopNativeDelay(){clearTimeout(this.delay);this.waiting=false}
  mediaEnd(){
    if(!this.playing||this.waiting)return;
    const source=this.compare?this.take:this;
    const cue=this.cues.findIndex(c=>Math.abs(c.a-source.a)<.01&&Math.abs(c.b-source.b)<.01);
    if(cue>=0&&cue!==this.index)this.highlight(cue);
    if($('shGap').checked&&!this.compare){
      this.waiting=true;
      this.media.pause();
      this.message('Твоя очередь. Повтори отрывок вслух.');
      this.delay=setTimeout(()=>{
        this.waiting=false;this.message('');this.done();
      },Math.max(1600,Math.min(15000,(this.b-this.a)*1000/this.rate+500)));
    }else this.done();
  }
  sourceFailed(){
    const compare=this.compare;
    this.stop(false);
    if(compare&&this.take){
      this.playError='Оригинал недоступен. Нажми «Послушать себя», чтобы включить свою запись отдельно.';
      this.soundNote();
    }
  }
  soundNote(){
    if(this.dead)return;
    const mine=this.mine,take=this.take;
    $('shEnableAudio').hidden=this.busy()||!take||(!mine.muted&&mine.volume>0);
    $('shListenMine').textContent=mine.paused?'▶ Послушать себя':'Ⅱ Пауза записи';
    $('shAudioNote').textContent=this.busy()||!take?'':this.playError||
      (mine.muted||mine.volume===0?'Звук записи выключен.':
       take.quiet?'В записи почти нет звука. Проверь выбор микрофона и запиши ещё раз.':
       !mine.paused?'Сейчас звучит твоя запись.':
       take.gain>1.2&&!take.original?'Тихую запись усилили для прослушивания.':'');
  }
  listenMine(restart){
    if(this.busy()||!this.take)return;
    this.stop(false);ShadowReview.dismiss();
    const mine=this.mine,take=this.take;
    if(restart||mine.ended||Number.isFinite(mine.duration)&&mine.duration-mine.currentTime<.12)mine.currentTime=0;
    this.playError='';this.soundNote();
    mine.play().catch(e=>{
      if(this.dead||this.take!==take||e.name==='AbortError')return;
      this.playError=e.name==='NotAllowedError'?'Нажми «Послушать себя», чтобы браузер включил запись.':
        'Не получилось включить запись. Попробуй ▶ на полосе аудио.';
      this.soundNote();
    });
  }
  busy(){return !!this.preparing||['requesting','recording','stopping'].includes(this.capture?.state)}
  clearTake(){
    this.mine.pause();
    this.mine.removeAttribute('src');this.mine.load();
    this.mine.hidden=true;
    $('shListenMine').hidden=true;
    $('shEnableAudio').hidden=true;
    $('shAudioNote').textContent='';this.playError='';
    for(const take of this.takes)URL.revokeObjectURL(take.url);
    this.takes=[];
    this.take=null;
    $('shAttempt').textContent='';
    $('shAnalysis').replaceChildren();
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
    this.seriesState(false);
    if(this.mode!==5&&!this.tutor.target&&this.a===0&&this.b===this.end()){
      const line=this.cues[this.lab?.index];
      if(line)this.range(line.a,line.b);
      else if(this.speech)this.range(this.index,this.index);
      else if(this.media){
        const time=this.media.currentTime;
        this.range(Math.max(0,time-5),Math.min(this.end(),time>=.5?time:5));
      }
    }
    this.tutor?.syncLoop();
    this.capture?.cancel();
    this.capture=new SMChatRecorder.Capture({kind:'audio',media:this.input.media,onState:s=>this.micState(s)});
    const cue=this.cues.findIndex(c=>Math.abs(c.a-this.a)<.01&&Math.abs(c.b-this.b)<.01);
    const phrase=this.mode===5?'':this.speech?this.lines[this.index]:this.tutor.target?.text||this.lines[cue]||'';
    this.requested={a:this.a,b:this.b,phrase,independent:this.mode===5,stage:this.tutor.stage};
    this.capture.start();
  }
  async micState(s){
    if(s.state==='preview'){
      const capture=this.capture;
      this.preparing=true;
      const info=await ShadowRecording.preview(s.blob,s.duration);
      if(this.dead||this.capture!==capture)return;
      this.preparing=false;
      Object.assign(s,info);
    }
    if(s.state!=='recording')this.input.stop();
    this.input.lock(this.busy());
    $('shListenMine').hidden=this.busy()||!this.take;
    this.soundNote();
    const btn=$('shMic'),hint=$('shRecHint');
    btn.textContent=({requesting:'Отменить',recording:'■ Стоп · '+clock(s.seconds),stopping:'Сохраняю…'})[s.state]||
      (this.mode===5?'Записать ответ':'Записать себя');
    $('shMode').disabled=this.busy();
    $('shTakes').disabled=this.busy();
    $('shMine').hidden=this.busy()||!this.url;
    $('shPlay').disabled=this.busy();
    $('shCompare').disabled=this.busy()||!this.url;
    $('shAnalysis').hidden=this.busy();
    $('shAttempt').hidden=this.busy();
    for(const el of document.querySelectorAll('#shPace button,#shTokens button,#shPractice button'))el.disabled=this.busy();
    if(s.state==='requesting')hint.textContent='Разреши доступ к микрофону.';
    if(s.state==='idle')hint.textContent='Запись отменена.';
    if(s.state==='recording'){
      if(s.seconds===0){
        this.requested.inputName=s.stream.getAudioTracks()[0]?.label;
        this.activity('mic');this.input.start(s.stream);
      }
      hint.textContent='Идёт запись. До 5 минут.';
    }
    if(s.state==='error'){
      hint.textContent=this.input.issue?'Попробуй записать ещё раз.':s.error;
    }
    if(s.state==='preview'){
      this.takes.unshift({...this.requested,n:++this.takeNumber,url:URL.createObjectURL(s.preview||s.blob),
        duration:s.duration,blob:s.blob,preview:s.preview,gain:s.gain,quiet:s.quiet});
      // Keep older short attempts selectable without a per-session recording limit.
      const bytes=t=>t.blob.size+(t.preview?.size||0);
      let size=this.takes.reduce((n,t)=>n+bytes(t),0);
      while(this.takes.length>1&&size>24*1024*1024){
        const old=this.takes.pop();size-=bytes(old);URL.revokeObjectURL(old.url);
      }
      $('shTakes').innerHTML=this.takes.map((t,i)=>`<option value="${i}">Попытка ${t.n} · ${clock(t.duration)}</option>`).join('');
      $('shTakes').hidden=this.takes.length===1;
      this.useTake(this.takes[0]);
      this.activity('record');
    }
  }
  useTake(take){
    this.stop();this.take=take;this.url=take.url;
    $('shAttempt').textContent='Попытка '+take.n+(take.phrase?' · '+take.phrase:'')+(take.inputName?' · '+take.inputName:'');
    $('shTakes').value=String(this.takes.indexOf(take));
    this.mine.src=this.url;this.mine.hidden=false;
    this.playError='';$('shListenMine').hidden=false;this.soundNote();
    $('shCompare').disabled=false;
    $('shCurve').hidden=true;
    $('shCurve').setAttribute('aria-label','Высота голоса и громкость записи');
    $('shRecHint').textContent='Запись '+clock(take.duration)+'. Выбери попытку для проверки. Записи хранятся в этой вкладке до смены материала (до 24 МБ).';
    $('shAnalysis').replaceChildren();
    if(take.duration<=12)ShadowCoach.attach($('shAnalysis'),take.blob,take.phrase,{take,player:this});
    else $('shAnalysis').textContent='Для разбора произношения запиши одну фразу до 12 секунд.';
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
      const take=this.take;
      if(take.independent||(!this.item.licence&&this.item.kind!=='lesson')||take.b-take.a>20)return;
      // Only the licensed same-origin recordings can be decoded for a comparison.
      this.referenceBytes??=fetch(this.item.url,{credentials:'omit'}).then(r=>{
        if(!r.ok)throw Error('source');
        return r.arrayBuffer();
      }).catch(()=>{this.referenceBytes=null;return null});
      const bytes=await this.referenceBytes;
      if(!bytes||this.dead||this.url!==url)return;
      const ref=await VL.analyse(bytes,{a:take.a,b:take.b});
      if(this.dead||this.url!==url||ref.voiced<.15)return;
      take.reference=ref;
      VL.draw(canvas,ref,track);
      const seconds=d=>d.toFixed(1).replace('.',',')+' с';
      canvas.setAttribute('aria-label','Сравнение интонации и громкости оригинала и записи');
      $('shRecHint').textContent='Пунктир — образец ('+seconds(ref.dur)+'), сплошная линия — ты ('+seconds(track.dur)+'). '+
        'Сравни, где голос поднимается и опускается. Заливка показывает громкость. Длины фраз на графике выровнены.';
    }catch{/* The recording can still be played without AudioContext. */}
  }
  pause(){
    this.stop();
    if(this.busy())this.record();
  }
  destroy(){
    $('shPlayer').after($('shRecord'));
    this.dead=true;
    this.stop();
    this.capture?.cancel();this.input.destroy();
    this.clearTake();
    $('shAnalysis').hidden=false;$('shAttempt').hidden=false;
    $('shMode').disabled=false;
    $('shMic').textContent='Записать себя';$('shTakes').disabled=false;
    this.mine.onplay=this.mine.onpause=this.mine.onended=this.mine.onvolumechange=this.mine.onerror=null;
    if(this.media){
      for(const name of ['onloadedmetadata','onplay','onplaying','onpause','onended','onerror','onseeked'])this.media[name]=null;
      this.fullscreen?.abort();
      if(this.youtube)this.media.destroy();
      else{this.media.removeAttribute('src');this.media.load()}
    }
  }
}
window.ShadowPlayer=Player;
})();
