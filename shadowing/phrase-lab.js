/* A practice line is always a range of the current player. Neither the media
   nor text from the YouTube frame is read or copied. */
(function(root){
'use strict';
const $=id=>document.getElementById(id);
const seconds=t=>t.toFixed(1).replace('.',',')+' с';
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const clean=s=>s.toLowerCase().replace(/[’‘]/g,"'").replace(/[^\p{L}\d']+/gu,' ').trim();
function locate(cues,value,current=-1){
  const needle=clean(value);
  if(!needle)return -1;
  const matches=c=>(' '+clean(c.line)+' ').includes(' '+needle+' ');
  return cues[current]&&matches(cues[current])?current:cues.findIndex(matches);
}
// Practice suggestions are based on the written line, never presented as a
// measurement of the speaker's voice. Also used with the learner's own VTT.
function suggestion(line){
  const words=line.match(/[a-z]+(?:[’'][a-z]+)*/ig)||[];
  if(!words.length)return ['','','Сравни паузы с оригиналом, затем повтори фразу в том же темпе.'];
  const last=words.at(-1);
  const contraction=words.find(w=>/['’](ll|ve|re|m|d|s)$|n['’]t$/i.test(w));
  const link=line.match(/\b[a-z]+[bdgklmnprstvz] [aeiou][a-z]+\b/i)?.[0];
  const reduced=line.match(/\b(to|and|of|for|can|the|a|an) [a-z]{3,}\b/i)?.[0];
  if(/\?["”]?$/.test(line))return [last,'','Повтори вопрос с той же высотой голоса на последнем слове. Сравни начало и конец.'];
  if(contraction)return [contraction,'','Повтори сокращение вместе с соседним словом. Сохрани ту же длину и ритм.'];
  if(link)return [link,'','Послушай стык согласного и гласного в выделенных словах. Соедини их без лишней паузы.'];
  if(reduced)return [reduced,'','Прислушайся к первому слову выделенной группы. Повтори его так же легко и быстро, как в записи.'];
  const long=words.reduce((a,b)=>a.length>b.length?a:b);
  if(long.length>6)return [long,'','Найди на слух сильный слог выделенного слова. Повтори слово в ритме фразы, затем всю реплику.'];
  return [last,'','Послушай окончание. Повтори последнее слово, затем добавь к нему начало, сохранив мелодику.'];
}
function panel(){
  return `<details id="shLinePanel" hidden>
    <summary><span id="shNoteTitle"></span> <span id="shNoteTime"></span></summary>
    <button type="button" id="shCueOriginal" lang="en" title="Услышать реплику из записи"></button>
    <div id="shMeaning"></div><p id="shSoundTip"></p>
    <details id="shLinksInLine"><summary>Связная речь и ритм</summary>
      <small>Подсказки по тексту. Прислушайся, какие соединения использует сам спикер.</small>
      <div class="fl-line" lang="en"></div><div class="sh-patterns"></div>
    </details>
    <div class="sh-row">
      <button id="shBackCue" aria-label="Предыдущая фраза">← Назад</button>
      <button id="shCueSlow">Медленно</button>
      <button id="shCueRecord">Записать фразу</button>
      <button id="shCueSave">В словарь</button>
    </div>
  </details>
  <details id="shVideoGuide" hidden><summary></summary><ol></ol>
    <div class="sh-row"><span>Повторить за спикером</span>
      <button data-rewind="3">3 с</button><button data-rewind="5">5 с</button><button data-rewind="8">8 с</button></div>
    <small>Нажми сразу после реплики. Если видео ещё не шло, прозвучит начало.</small>
  </details>`;
}
function scriptPanel(item){
  const original=item.transcript?`<a id="shReadSource" href="${item.transcript}" target="_blank" rel="noopener noreferrer">Текст у ${item.source} ↗</a>`:'';
  return `<section id="shScriptBox" hidden>
    <div class="sh-row"><strong>Реплики под видео</strong>${original}</div>
    <small>${item.yt?'YouTube показывает титры только внутри видео.':'В этом выпуске нет субтитров с таймкодами.'} Для повтора по строкам добавь свой текст или выбери «Диалоги».</small>
    <details id="shScriptTools"><summary>Добавить свой диалог</summary>
      <p>Используй текст, на который у тебя есть права. Загрузи VTT или SRT либо вставь по одной реплике на строку. Имена и время можно пропустить.</p>
      <button type="button" id="shOpenFile">Выбрать файл</button>
      <textarea id="shPaste" aria-label="Свой диалог" maxlength="150000" lang="en" rows="3" placeholder="0:02 Alex: Are we ready?&#10;0:05 Jo: Almost!"></textarea>
      <button type="button" class="primary" id="shApplyText">Показать реплики</button>
      <div id="shTiming" hidden>
        <p id="shTimingLine" lang="en"></p>
        <div class="sh-row"><button type="button" id="shMark" class="primary">Начало реплики</button>
          <button type="button" id="shUndo">Назад</button></div>
      </div>
      <small>Текст останется в этой вкладке до смены материала.</small>
      <small id="shScriptNote" role="status"></small>
    </details>
  </section>`;
}
function editor(){
  return `<details id="shOwnCues" hidden><summary>Мои фразы и субтитры</summary>
    <p>Отметь начало и конец реплики в плеере или выбери последние секунды. Можно уточнить время ниже.</p>
    <form id="shAddCue" class="sh-row">
      <label>Текст реплики<input lang="en" maxlength="200" required placeholder="Что говорит спикер?"></label>
      <button class="primary">Сохранить фразу</button>
    </form><small>Только в этом браузере. Сохраняются текст и время, без копии записи.</small>
    <small id="shEditNote" role="status"></small><div id="shPersonal"></div></details>`;
}
class Lab{
  constructor(player,userId){
    this.player=player;
    const item=player.item;
    this.key='sh-lines-1:'+userId+':'+item.id;
    if($('shScriptBox'))this.setupScript();
    this.local=[];
    if(!item.captions&&userId){
      try{
        const rows=JSON.parse(localStorage.getItem(this.key));
        if(Array.isArray(rows))this.local=rows.filter(c=>c&&typeof c.line==='string'&&c.line.length<=200&&
          Number.isFinite(c.a)&&Number.isFinite(c.b)&&c.a>=0&&c.b-c.a>=.2&&c.b<=item.seconds+2).slice(0,250);
      }catch{}
      this.setupEditor();
    }
    const guide=ShadowNotes.guides[item.yt]||ShadowNotes.prompts[item.id];
    if(guide||!item.captions){
      const block=$('shVideoGuide');
      block.querySelector('summary').textContent=guide?'Разбор видео · '+guide[0]:'Повторять по отрывкам';
      const tips=guide?guide.slice(1):['Поймай короткую реплику с законченной мыслью.','Сравни длительность пауз и последнее ударное слово с оригиналом.'];
      for(const tip of tips){
        const li=document.createElement('li');li.textContent=tip;block.querySelector('ol').append(li);
      }
      block.querySelectorAll('[data-rewind]').forEach(b=>b.onclick=()=>player.recent(+b.dataset.rewind,1));
    }
    $('shLinksInLine').ontoggle=()=>{if(!player.dead&&$('shLinksInLine').open)this.connections()};
    $('shCueOriginal').onclick=()=>player.practiceLine(this.index,1);
    $('shBackCue').onclick=()=>player.practiceLine(this.index-1,1);
    $('shCueSlow').onclick=()=>{
      if(player.busy())return;
      const options=Array.from($('shRate').options,o=>+o.value).filter(n=>n<1);
      if(!options.length)return;
      const lower=options.filter(n=>n<player.rate&&n<=.75);
      const rate=lower.length?Math.max(...lower):Math.min(...options);
      player.practiceLine(this.index,1,false,Math.min(rate,player.rate));
    };
    $('shCueRecord').onclick=()=>{
      if(player.busy())return;
      const c=player.cues[this.index];
      if(!c)return;
      player.range(c.a,c.b);
      player.switchMode(4);
      $('shRecord').scrollIntoView({block:'nearest'});
      player.record();
    };
    $('shCueSave').onclick=()=>{
      const cue=player.cues[this.index];
      if(cue)player.saveWord(cue.line,this.meaning);
    };
  }
  setupScript(){
    const p=this.player,box=$('shPaste'),note=$('shScriptNote'),mark=$('shMark');
    let rows=[],times=[];
    const preview=()=>{
      const c=rows[times.length];
      $('shTimingLine').textContent=c?(times.length+1)+' / '+rows.length+' · '+(c.speaker?c.speaker+' — ':'')+c.line:'';
      $('shUndo').disabled=!times.length;
      mark.textContent=c?'Начало реплики '+(times.length+1):'Конец последней реплики';
      note.textContent=c?'Включи оригинал. Нажимай «Начало реплики», когда слышишь показанную строку.':'Нажми в конце последней строки.';
    };
    const open=cues=>{
      if(!cues.length||cues.length>2500||cues.some((c,i)=>!(c.a>=0&&c.b-c.a>=.09&&c.b<=p.end()+.01)||i&&c.a<cues[i-1].b-.001)){
        note.textContent='Проверь время строк. Реплики должны идти по порядку в пределах записи без пересечений.';
        return;
      }
      p.stop();p.captionId=(p.captionId||0)+1;
      p.range(0,p.end());p.useCaptions(cues,'file');
      $('shTranscript').scrollIntoView({block:'nearest'});
    };
    $('shOpenFile').onclick=()=>{if(!p.busy())$('subFile').click()};
    box.oninput=()=>{
      $('shApplyText').hidden=false;$('shTiming').hidden=true;note.textContent='';
    };
    $('shApplyText').onclick=()=>{
      if(p.busy())return;
      rows=ShadowLibrary.dialogue(box.value,p.end());times=[];
      if(!rows.length||rows.length>2500){note.textContent='Введи до 2500 реплик, каждую с новой строки.';return}
      if(rows.some(r=>r.a!=null)){open(rows);return}
      $('shTiming').hidden=false;$('shApplyText').hidden=true;
      preview();
    };
    $('shUndo').onclick=()=>{times.pop();preview()};
    mark.onclick=()=>{
      if(p.busy()||!rows.length)return;
      const t=+p.media.currentTime.toFixed(3);
      if(times.length&&t-times.at(-1)<.1){note.textContent='Дождись следующей реплики или вернись на шаг назад.';return}
      if(times.length===rows.length){
        open(rows.map((r,i)=>({...r,a:times[i],b:times[i+1]??t})));
      }else{times.push(t);preview()}
    };
  }
  setupEditor(){
    const p=this.player,form=$('shAddCue'),input=form.querySelector('input'),note=$('shEditNote');
    const store=rows=>{
      try{localStorage.setItem(this.key,JSON.stringify(rows))}
      catch{note.textContent='Браузер не смог сохранить фразы.';return false}
      this.local=rows;
      this.showPersonal();
      p.stop();p.captionId=(p.captionId||0)+1;
      p.useCaptions(rows,'personal');
      return true;
    };
    form.onsubmit=e=>{
      e.preventDefault();
      if(p.busy())return;
      const line=input.value.trim(),a=p.a,b=p.b;
      if(!line)return;
      if(b-a<.2||b-a>30||b>p.end()+.01){
        note.textContent='Выбери отрывок от 0,2 до 30 секунд.';return;
      }
      const rest=this.local.filter(c=>c.a!==a||c.b!==b);
      if(rest.length>=250){note.textContent='Можно сохранить до 250 реплик к одной записи.';return}
      if(rest.some(c=>c.a<b&&c.b>a)){note.textContent='Время пересекается с другой фразой. Уточни границы.';return}
      if(!store([...rest,{a,b,line}].sort((l,r)=>l.a-r.a)))return;
      input.value='';note.textContent='Сохранено. Нажми на реплику, чтобы услышать оригинал.';
      p.range(a,b);
    };
    this.showPersonal();
  }
  showPersonal(){
    const box=$('shPersonal'),p=this.player;
    box.replaceChildren();
    this.local.forEach((c,i)=>{
      const row=document.createElement('div'),play=document.createElement('button'),remove=document.createElement('button');
      row.className='sh-row';
      play.textContent='▶ '+time(c.a)+' · '+c.line;
      play.onclick=()=>{if(!p.busy()){p.range(c.a,c.b);p.play()}};
      remove.textContent='Убрать';remove.setAttribute('aria-label','Убрать фразу '+(i+1));
      remove.onclick=()=>{
        if(p.busy())return;
        const rows=this.local.filter(v=>v!==c);
        try{localStorage.setItem(this.key,JSON.stringify(rows))}
        catch{$('shEditNote').textContent='Не удалось убрать фразу.';return}
        this.local=rows;this.showPersonal();
        if(p.captionSource==='personal'){p.stop();p.useCaptions(rows,'personal');p.range(0,p.end())}
        $('shEditNote').textContent='Фраза убрана.';
      };
      row.append(play,remove);box.append(row);
    });
  }
  show(visible){
    this.visible=visible;
    const p=this.player;
    $('shVideoGuide').hidden=!visible||!!p.item.captions;
    $('shOwnCues').hidden=!visible||!!p.item.captions||p.captionSource==='file';
    this.display(p.index);
  }
  connections(){
    const cue=this.player.cues[this.index];
    if(!cue||!window.SMS?.flow)return;
    const flow=SMS.flow(cue.line,{accent:this.player.item.accent==='US'?'US':'GB'});
    const area=$('shLinksInLine');
    area.querySelector('.fl-line').innerHTML=flowHTML(flow);
    area.querySelector('.sh-patterns').innerHTML=flow.items.length?patsHTML(flow):'';
  }
  display(index){
    const p=this.player,box=$('shLinePanel'),cue=p.cues[index];
    const has=!!(this.visible&&p.cues.length);
    box.hidden=!has;
    if(!has)return;
    // Keep the lesson open during a pause between utterances. The live subtitle
    // itself still disappears exactly when the cue ends.
    const upcoming=cue?-1:p.cues.findIndex(c=>c.a>p.media.currentTime);
    const j=cue?index:upcoming<0?p.cues.length-1:Math.max(0,upcoming-1);
    this.index=j;
    const {line,a,b}=p.cues[j];
    const row=p.captionSource==='lesson'&&ShadowNotes.lessons[p.item.id]?.[j];
    const [focus,meaning,tip]=row||suggestion(line);
    this.meaning=meaning;
    $('shNoteTitle').textContent='Разбор фразы '+(j+1)+' из '+p.cues.length;
    $('shNoteTime').textContent=time(a)+' · '+seconds(b-a);
    const btn=$('shCueOriginal'),start=focus?line.toLowerCase().indexOf(focus.toLowerCase()):-1;
    btn.replaceChildren('▶ ');
    if(start>=0){
      const strong=document.createElement('strong');
      strong.textContent=line.slice(start,start+focus.length);
      btn.append(line.slice(0,start),strong,line.slice(start+focus.length));
    }else btn.append(line);
    $('shMeaning').textContent=meaning;
    $('shSoundTip').textContent=tip;
    if($('shLinksInLine').open)this.connections();
    $('shBackCue').disabled=j===0;
    $('shCueSlow').disabled=!Array.from($('shRate').options).some(o=>+o.value<1);
  }
}
root.ShadowPhrases={panel,editor,scriptPanel,Lab,locate,suggestion};
})(window);
