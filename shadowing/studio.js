(function(){
'use strict';
const L=window.ShadowLibrary, $=id=>document.getElementById(id), esc=SMUI.esc;
const q=new URLSearchParams(location.search);
const day=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
const time=sec=>Math.floor(sec/60)+' мин '+Math.floor(sec%60)+' с';
const option=(value,name)=>`<option value="${esc(value)}">${esc(name)}</option>`;
const choices=(id,any,pairs)=>$(id).innerHTML=(any?option('',any):'')+pairs.map(([v,name])=>option(v,name)).join('');
const format={speech:'По фразам',audio:'Подкаст',video:'Видео',lesson:'Видео · CC',voice:'Аудио · CC',youtube:'YouTube'};
const videos=window.ShadowVideos;
const podcasts=i=>['audio','voice'].includes(i.kind)||['6 Minute English','Real Easy English'].includes(i.show);
const kindMatch=(i,k)=>!k||i.kind===k||k==='timed'&&!!i.captions||k==='dialogue'&&!!i.turns||
  k==='lesson'&&i.kind==='video'&&!!i.captions||k==='bbc'&&i.source.startsWith('BBC')||
  k==='bbc-video'&&i.source==='BBC Learning English'||k==='stars'&&i.speakers?.length||k==='podcast'&&podcasts(i)||k==='direct'&&!i.yt||
  k==='accents'&&(i.kind==='voice'||i.topic==='Акценты'||i.id==='chloe-moretz');
const accentName=i=>['US','GB','AU'].includes(i.accent)?i.accent:L.accents[i.accent];
function alternative(i){
  const film=videos.filter(v=>v.kind==='lesson'),byId=id=>film.find(v=>v.id===id);
  // A different recording always has its own title, history and assignment.
  return videos.find(v=>v.captions&&v.speakers?.some(name=>i.speakers?.includes(name)))||
    byId(({'I_tRSrPru94':'introductions',FELS5g6b1Tk:'introductions',c6_7RYaNgdA:'people-watching',
      lrTRNbC3BDQ:'friday-plans','JgB6-RWnV9M':'directions',O6h8qq5rBi0:'new-job',N2StxicQois:'next-summer'})[i.yt])||
    (i.speakers?.length&&byId('chloe-moretz'))||film.find(v=>v.topic===i.topic&&v.level===i.level)||
    film.find(v=>v.level===i.level)||byId(i.level.startsWith('A')?'mia-bag':'ideas-room');
}
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'')
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function searchFor(query){
  // A speaker's first and last names may be entered in different alphabets.
  const terms=query.split(' ').filter(t=>t!=='и'&&t!=='and');
  const compact=terms.join('');
  const nominative=s=>s.replace(/^([а-я]{3,}?)(?:ои|ою|у|ы|и|е)$/u,'$1а');
  return i=>{
    const names=normalize([...(i.speakers||[]),...(i.turns||[]),i.aliases].join(' '));
    if(names&&compact){
      const joined=names.replaceAll(' ','');
      if(joined.includes(compact)||joined.includes(nominative(compact)))return true;
      if(terms.length>1&&terms.every(t=>names.includes(t)||names.includes(nominative(t))))return true;
    }
    return normalize([i.title,i.source,i.show,i.topic,i.accent,L.accents[i.accent],names,...i.lines].join(' ')).includes(query);
  };
}
const feed='https://raw.githubusercontent.com/limonatti/superminds-1/codex/shadowing-feeds/voa.json';
const external=(url,title)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`;

function start(user,role,stopSounds){
  const teacher=role==='teacher', mobile=()=>matchMedia('(max-width: 980px)').matches;
  const items=new Map([...videos,...L.scripts].map(it=>[it.id,it]));
  let player,item,session,hw,roster=[],vocab=[],view='practice',limit=15,visible=[];
  let running=false,stage=-1,elapsed=0,last=performance.now(),active=last,stages,ready=false;
  const history=new CourseWorkStore({course:'shadowing',
    onAccountChange:()=>location.reload(),
    onStatus:msg=>{$('shStatus').textContent=msg.replace(/Ответы|ответы/g,'Данные')},
    onChange:()=>{if(view==='history')drawHistory()}
  });
  const sync=history.start().then(()=>{
    if(history.user?.id!==user.id)throw Error('Проверь вход в аккаунт');
    ready=true;
    for(const [key,pin] of Object.entries(history.records)){
      if(!key.startsWith('pin:')||!pin.saved||!pin.episode)continue;
      const pinnedShow=L.episode(pin.episode);
      if(pinnedShow&&key==='pin:'+pinnedShow.id&&!items.has(pinnedShow.id))items.set(pinnedShow.id,pinnedShow);
    }
    const pref=history.records.settings;
    if(!session && pref){
      if(!q.has('hw')&&!q.has('item')&&!q.has('collection')&&(!pref.level||Object.hasOwn(L.levels,pref.level))){
        $('shLevel').value=pref.level;
        if(L.goals.includes(pref.goal))$('shGoal').value=pref.goal;
      }
      if(L.minutes.includes(pref.minutes))$('shMinutes').value=pref.minutes;
      showPlan();
    }
  });
  // The original sound drills share the diary. Never send free-form phrase text.
  let drill,drillSince;
  window.ShadowStudio.mic=()=>player?.input;
  window.ShadowStudio.oldActivity=(action,own)=>{
    if(!ready)return;
    if(action==='listen'||action==='mic'){
      const title=own?'Своя фраза':'Звук /'+(SOUNDS[sndSel]?.ipa||'')+'/';
      if(!drill||drill.title!==title)drill={key:'session:'+crypto.randomUUID(),day:day(),title,level:'Практика',
        started:Date.now(),seconds:0,recordings:0,modes:[]};
      const mode=action==='listen'?1:4;
      if(!drill.modes.includes(mode))drill.modes.push(mode);
      drillSince=performance.now();
    }else if(drillSince!=null){
      if(action!=='cancel'){
        drill.seconds+=Math.min(300,(performance.now()-drillSince)/1000);
        if(action==='record')drill.recordings++;
        history.set(drill.key,{...drill,seconds:Math.round(drill.seconds)});
      }
      drillSince=null;
    }
  };
  function saveSettings(){
    if(ready)history.set('settings',{minutes:+$('shMinutes').value,level:$('shLevel').value,goal:$('shGoal').value});
  }
  function mark(action){
    if(action==='listen'||action==='mic')closePodcast();
    if(!item||!ready||view!=='practice')return;
    active=performance.now();
    if(!session){
      session={key:'session:'+crypto.randomUUID(),day:day(),item:item.id,title:item.title,level:item.level,
        started:Date.now(),seconds:0,modes:[],recordings:0,hw:hw?.id||null};
      last=active;
    }
    if(!session.modes.includes(player.mode))session.modes.push(player.mode);
    if(action==='listen')session.listened=true;
    if(action==='record')session.recordings++;
    if(action==='record')save();
    $('shFinish').hidden=false;
  }
  function save(){
    if(!session||(!session.seconds&&!session.recordings&&!session.listened))return;
    const {ticking,...record}=session;
    history.set(session.key,{...record,seconds:Math.floor(session.seconds)});
  }
  function pause(){
    running=false;
    player?.pause();
    $('shStart').textContent=stage<0?'Начать план':'Продолжить';
    save();
  }
  function finish(complete=false){
    pause();
    const practiced=session?.seconds||0;
    if(session){session.completed=complete;save()}
    stage=-1;elapsed=0;session=null;
    $('shStart').textContent='Начать план';$('shMinutes').disabled=false;$('shFinish').hidden=true;
    showPlan();
    $('shStageText').textContent=(complete?'План выполнен. ':'')+'Время практики — '+time(practiced)+'.';
  }
  function showPlan(){
    stages=L.plan(+$('shMinutes').value);
    $('shStages').innerHTML=stages.map((s,i)=>`<div class="${i===stage?'current':i<stage?'past':''}">
      <strong>${clock(s.seconds)}</strong> ${['Слушай','Слова','Повторяй','Запись','Говори'][i]}</div>`).join('');
    $('shStageText').textContent=stage>=0?stages[stage].name:'';
    showClock();
  }
  function showClock(){
    $('shClock').textContent=stage>=0?clock(Math.ceil(stages[stage].seconds-elapsed)):session?clock(session.seconds):'';
  }
  function mode(n){
    if(player.busy())return;
    player.setMode(n,!running);
    $('shMode').value=n;
    $('shHelp').textContent=player.youtube&&n===2?'Следи за английскими субтитрами в видео и говори в том же ритме.':
      player.youtube&&n===3?'Выключи субтитры кнопкой CC в самом видео. Повтори фразу на слух.':
      player.media&&n===1?'Выбери короткий отрывок. После каждого повтора будет пауза для ответа.':
      !player.speech&&!player.cues.length&&!item.captions&&n===2 ?
      'Подключи субтитры с таймкодами или выбери материал с текстом по фразам.' : L.modes[n][1];
    if(n===1)$('shVocab').open=true;
    if(n>=3)$('shVocab').open=false;
    if(n===5)$('shQuestion').textContent=item.prompt;
  }
  function nextStage(){
    if(player.busy()){
      player.pause();
      if(player.busy()){
        pause();$('shStageText').textContent='Прослушай свою запись и нажми «Продолжить».';return;
      }
    }
    stage++; elapsed=0;
    if(stage>=stages.length){finish(true);return}
    mode(stage===2&&!player.lines.length&&!player.youtube&&!item.captions?3:stages[stage].mode);
    showPlan();
    if(stage===1){
      $('shVocab').open=true;
      $('shHelp').textContent=player.speech?'Послушай синтетическую озвучку, повтори и сохрани выражение.':
        player.cues.length?'Нажми на выражение, послушай оригинал и повтори за спикером.':'Выдели фрагмент в плеере, повтори его и сохрани выражение.';
      $('shVocab').scrollIntoView({block:'nearest'});
    }
    if(stage===2)$('shVocab').open=false;
    if(stage===3)$('shRecord').scrollIntoView({block:'nearest'});
    if(stage===4)$('shQuestion').scrollIntoView({block:'nearest'});
    if(stage===0||stage===2){
      $('shPlayer').scrollIntoView({block:'nearest'});
      player.play();
    }
  }
  function tick(){
    const now=performance.now(),dt=Math.max(0,Math.min(1.25,(now-last)/1000));
    last=now;
    if(!session||view!=='practice'||document.hidden)return;
    const playing=(player.playing&&(!player.media||!player.media.paused||player.waiting))||!player.mine.paused||player.capture?.state==='recording';
    if(playing)active=now;
    if(!running&&!playing){if(session.ticking){delete session.ticking;save()}return}
    session.ticking=true;
    if(running&&now-active>90000){
      pause();$('shStageText').textContent='Таймер на паузе из-за отсутствия действий.';return;
    }
    const before=session.seconds;
    session.seconds+=dt;
    if(!session.modes.includes(player.mode))session.modes.push(player.mode);
    if(Math.floor(before/10)!==Math.floor(session.seconds/10))save();
    if(running){
      elapsed+=dt;
      if(elapsed>=stages[stage].seconds)nextStage();
    }
    showClock();
  }
  function viewTab(name){
    if((view==='sounds'||view==='own')&&!stopSounds())return;
    if(name==='practice'||name==='history')drill=null;
    if(view==='practice'&&view!==name){pause();closePodcast()}
    view=name;
    $('oldSh').hidden=name!=='sounds'&&name!=='own';
    if(name==='own'&&!OWN)openOwnForm();
    if(name==='sounds'&&OWN){
      if(SOUNDS.length)document.querySelector('#sndList [data-i]')?.click();
      else openOwnForm();
    }
    $('studio').hidden=name!=='practice';
    $('shHistory').hidden=name!=='history';
    document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(name===b.dataset.view)));
    if(name==='history'){
      drawHistory();
      SM.loadProgress().then(data=>{
        learned=new Set(Object.keys(data).filter(k=>k.startsWith('own-')&&data[k]?.status==='learned').map(k=>k.slice(4)));
        if(view==='history')drawHistory();
      }).catch(()=>{});
    }
    if(!$('oldSh').hidden)syncOldNav();
    placeMicPanel();
  }
  let learned=null;
  function drawHistory(){
    const rows=Object.values(history.records).filter(r=>r?.key?.startsWith('session:')&&r.seconds>=1).sort((a,b)=>b.started-a.started);
    const seconds=list=>list.reduce((n,r)=>n+r.seconds,0);
    const today=seconds(rows.filter(r=>r.day===day()));
    $('shHistory').innerHTML=`<h2>Мой прогресс</h2>
      <p>Сегодня <strong>${time(today)}</strong> · Всего <strong>${time(seconds(rows))}</strong> · Тренировок <strong>${rows.length}</strong></p>
      <p>Записей голоса — ${rows.reduce((n,r)=>n+r.recordings,0)}. Для оценки динамики произношения пока нет подтверждённых измерений.</p>
      <details><summary>Сохранено в словарь · ${vocab.length}${learned?' · Выучено '+vocab.filter(w=>learned.has(w.id)).length:''}</summary>
        ${vocab.map(w=>`<p><b>${esc(w.en)}</b> ${esc(w.ru)} ${learned?.has(w.id)?' · Выучено':''}</p>`).join('')}
        <a href="vocabulary.html">Открыть «Мои слова» →</a></details>
      <h3>История тренировок</h3>
      ${rows.map(r=>`<div class="sh-entry"><div>
        <strong>${esc(r.level)} · ${esc(r.title)}</strong>
        <small>${esc(new Date(r.started).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}))} · ${esc(r.modes.map(m=>L.modes[m]?.[0]).join(', '))}${r.completed?' · План выполнен':''}</small></div>
        <span>${clock(r.seconds)}</span>
        ${items.has(r.item)?`<button data-again="${esc(r.item)}">Повторить</button>`:''}</div>`).join('')||'<p>После первой практики здесь появится её длительность и материал.</p>'}`;
    $('shHistory').querySelectorAll('[data-again]').forEach(b=>b.onclick=()=>{viewTab('practice');select(items.get(b.dataset.again))});
  }
  function pinned(i){return !!history.records['pin:'+i.id]?.saved}
  function pinLabel(){
    const pin=$('shPin'),on=pinned(item);
    pin.textContent=on?'★ В избранном':'☆ В избранное';
    pin.setAttribute('aria-pressed',String(on));
    pin.title=on?'Убрать из избранного':'Сохранить материал, чтобы вернуться позже';
  }
  function filters(){
    const level=$('shLevel').value,goal=$('shGoal').value,query=normalize($('shSearch').value);
    $('levelHint').textContent=level?L.levels[level][1]:'';
    const kind=$('shKind').value,speaker=$('shSpeaker').value;
    const all=Array.from(items.values());
    const hits=query?all.filter(searchFor(query)):all;
    const bySpeaker=speaker?hits.filter(i=>i.speakers?.includes(speaker)):hits;
    const matches=bySpeaker.filter(i=>
      (!level||level===i.level)&&(!goal||i.goals.includes(goal))&&
      (!$('shTopic').value||$('shTopic').value===i.topic)&&(kind==='saved'?pinned(i):kindMatch(i,kind))&&
      L.matchesAccent(i,$('shAccent').value)&&
      (!$('shDuration').value||$('shDuration').value===(i.seconds<60?'short':i.seconds<=180?'medium':'long')));
    if(!matches.length&&(query||speaker)){
      // Keep the filters intact. Out-of-scope results require an explicit choice.
      const other=query&&!bySpeaker.length?hits:bySpeaker;
      if(other.length)return {list:other,outside:true};
    }
    if(kind==='podcast'){
      const groups=['audio','voice','youtube'].map(k=>matches.filter(i=>i.kind===k));
      const list=[];
      for(let n=0;n<Math.max(...groups.map(g=>g.length));n++)for(const group of groups)if(group[n])list.push(group[n]);
      return {list};
    }
    if(kind==='video')matches.sort((a,b)=>Number(!!b.captions)-Number(!!a.captions));
    if(kind==='saved')matches.sort((a,b)=>history.records['pin:'+b.id].at-history.records['pin:'+a.id].at);
    // Keep direct playback available first even when combining filters.
    else if(matches[0]?.yt){
      const local=matches.findIndex(i=>i.captions&&!i.yt);
      if(local>0)matches.unshift(matches.splice(local,1)[0]);
    }
    return {list:matches};
  }
  function results(){
    const {list,outside}=filters();
    visible=list;
    document.querySelectorAll('[data-collection]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.collection===$('shKind').value)));
    $('matchCount').textContent=visible.length;
    const quick=({podcast:[['audio','Аудио VOA'],['voice','BBC Radio 4'],['bbc-video','Видео BBC']],
      accents:[['Cockney','Кокни'],['Scotland','Шотландия'],['IE','Ирландия'],['AU','Австралия']],
      direct:[['timed','С разбором'],['lesson','Видео с текстом'],['voice','Голоса BBC'],['video','Видео VOA'],['audio','Подкасты VOA']],
      bbc:[['bbc-video','BBC Learning English'],['voice','BBC Radio 4']]})[$('shKind').value]||[];
    const tools=$('shCollectionTools');
    tools.hidden=!quick.length;
    tools.innerHTML=quick.map(([v,name])=>`<button data-filter="${v}" aria-pressed="${$('shAccent').value===v}">${name}</button>`).join('');
    const notice=outside?'<p class="sh-global-note" role="status">С этими фильтрами совпадений нет. Вот что нашлось во всей библиотеке.</p>':'';
    $('shResults').innerHTML=notice+visible.slice(0,limit).map(i=>`
      <button class="material" data-item="${i.id}" aria-pressed="${i===item}">
        ${i.poster?`<img src="${esc(i.poster)}" loading="lazy" alt="" referrerpolicy="strict-origin-when-cross-origin">`:''}
        <small>${pinned(i)?'★ ':''}${esc(i.level)} · ${i.rss&&i.captions?'Видео · авто-CC':format[i.kind]} · ${i.kind==='speech'?'≈ ':''}${clock(i.seconds)} · ${esc(accentName(i))}</small>
        <strong lang="en">${esc(i.title)}</strong>
        ${i.show?`<small>${esc(i.rss?'VOA':i.source)}${i.show===i.source?'':' · '+esc(i.show)}</small>`:''}
      </button>`).join('')+(visible.length>limit?'<button id="shMore">Показать ещё</button>':'')||
      ($('shKind').value==='saved'?'<p>Нажми «☆ В избранное» у названия, чтобы сохранить материал здесь.</p><button id="clearEmpty">Выбрать материал</button>':
      '<p>Совпадений нет. Попробуй изменить уровень или цель.</p><button id="clearEmpty">Сбросить фильтры</button>');
    $('shResults').querySelectorAll('img').forEach(img=>img.onerror=()=>img.remove());
    if($('shMore'))$('shMore').onclick=()=>{limit+=20;results()};
    if($('clearEmpty'))$('clearEmpty').onclick=reset;
    return outside;
  }
  function reset(){
    document.querySelectorAll('.sh-filters input,.sh-filters select').forEach(f=>f.value='');
    refresh();
  }
  function refresh(e){
    limit=15;
    const outside=results();
    if(e?.target!==$('shSearch'))saveSettings();
    $('shResults').scrollTop=0;
    if(!outside&&!session&&!hw&&visible.length&&!visible.includes(item))select(visible[0],null,false);
    if(visible.length&&item&&!visible.includes(item)&&!mobile())$('library').open=true;
    if(mobile()&&!visible.length)$('library').open=true;
  }
  function select(next,assignment=null,collapse=true){
    if(!next||player?.busy())return;
    if(next===item&&!assignment){
      if(mobile())$('library').open=false;
      return;
    }
    if(session)finish();
    player?.destroy();
    closePodcast();
    hw=assignment;item=next;
    $('studio').classList.toggle('sh-film',!!item.yt||!!item.captions||item.kind==='video');
    const label=item.yt?external(item.link,item.source+' · '+item.show+' · YouTube'):
      item.rss?external(item.link,'VOA Learning English')+' · '+esc(item.show)+(item.captions?' · Автосубтитры EN':''):
      item.licence?external(item.link,item.source)+(item.source===item.show?'':' · '+esc(item.show))+
        ' · '+external(item.licence==='VOA'?'https://learningenglish.voanews.com/p/6861.html':'https://creativecommons.org/licenses/by/3.0/',item.licence==='VOA'?'learningenglish.voanews.com':item.licence):
      esc(item.source)+(item.captions?' · видео с субтитрами':' · синтез речи');
    $('shTitle').innerHTML=`
      <button id="shPin"></button>
      <small>${esc(item.level)} · ${esc(L.levels[item.level][0])} · ${esc(L.accents[item.accent])} · ${esc(item.topic)}</small>
      <h2 lang="en">${esc(item.title)}</h2>
      <small>${label}${item.link&&!item.licence?' · уровень примерный':''} · ${item.kind==='speech'?'≈ ':''}${clock(item.seconds)}</small>`;
    pinLabel();
    $('shPin').onclick=()=>{
      if(!ready)return;
      history.set('pin:'+item.id,{saved:!pinned(item),at:Date.now(),episode:item.rss});
      pinLabel();results();
    };
    if(item.licence){
      const details=document.createElement('details');
      details.className='sh-credit';
      details.innerHTML=`<summary>Об этом фрагменте</summary><small>${external(item.link,item.credit)} · ${esc(item.source)}.
        Для тренировки подготовлены короткий отрывок${item.kind==='lesson'?', кадрирование':''} и субтитры.</small>`;
      $('shTitle').append(details);
    }
    if(item.kind==='speech'&&['C1','C2'].includes(item.level)){
      const native=document.createElement('button');
      native.className='sh-native';
      native.textContent='Интервью носителей · BBC Radio 4';
      native.onclick=()=>{
        $('shSources').open=true;
        document.querySelector('[data-show="1"]').click();
        $('shPodcast').scrollIntoView({block:'nearest'});
      };
      $('shTitle').append(native);
    }
    player=new ShadowPlayer(item,mark,word,user.id);
    if(item.yt){
      const next=alternative(item);
      $('shBackup').textContent=(next.kind==='voice'?'Слушать':'Смотреть')+' без YouTube · '+next.title;
      $('shBackup').title=hw?'Другой материал для практики. Он не заменит назначенное задание.':'Другой материал с субтитрами';
      player.backup=()=>{
        if(player.busy())return;
        const wasHomework=hw;
        select(next);
        if(item!==next)return;
        if(wasHomework){
          $('shHomework').hidden=false;
          $('shHomework').innerHTML='Самостоятельная практика. '+external('homework.html?hw='+encodeURIComponent(wasHomework.id),'Вернуться к заданию');
        }
        player.play();
      };
    }
    player.switchMode=mode;
    player.cycle=()=>running&&(stage===0||stage===2)&&player.speech;
    mode(0);showPlan();
    if(assignment&&item.kind!=='speech'){
      const clip=JSON.parse(assignment.note).clip;
      if(Array.isArray(clip)&&clip.length===2&&clip.every(Number.isFinite))player.range(...clip);
    }
    $('shVocab').open=false;
    player.onCaptions=()=>{
      drawPairs();
      if(!assignment&&q.get('item')===item.id&&item.captions&&player.captionSource!=='file'){
        const j=Number(q.get('phrase'))-1;
        const cue=player.cues[j];
        if(cue&&!player.playing){
          player.range(cue.a,cue.b);
          $('shLinePanel').open=true;
          q.delete('phrase');
        }
      }
    };
    $('shEn').value='';$('shRu').value='';$('shWordNote').textContent='';
    drawPairs();
    drawHomework();
    if(teacher)drawAssign();
    if(mobile()&&collapse){
      $('library').open=false;
      $('shTitle').scrollIntoView({block:'nearest'});
    }
    results();
  }
  function drawPairs(){
    const box=$('shPairs'),help=$('shPairHelp');
    const timed=player.cues.length>0;
    help.textContent=player.speech?'Текстовое упражнение с синтезом речи.':
      timed?'Нажми на выражение, чтобы услышать всю реплику спикера.':
      item.pairs.length?'Слова по теме для самостоятельного ответа. Звук доступен при повторе отрывка в самом плеере.':
      'Для повтора выбери отрывок в плеере.';
    box.replaceChildren();
    const pairs=item.pairs.map(([en,ru])=>[en,ru,ShadowPhrases.locate(player.cues,en)]);
    if(timed&&!pairs.some(row=>row[2]>=0)){
      const unique=new Set();
      for(const [i,c] of player.cues.entries()){
        if(c.line.length<12||c.line.length>82||/welcome to english in a minute/i.test(c.line)||unique.has(c.line))continue;
        pairs.push([c.line,'',i]);unique.add(c.line);
        if(unique.size>=4)break;
      }
    }
    for(const [n,[en,ru,i]] of pairs.entries()){
      if(timed&&i<0)continue;
      const button=document.createElement('button');
      button.dataset.pair=n;button.lang='en';
      button.textContent=i<0?en:'▶ '+clock(player.cues[i].a)+' · '+en;
      button.title=i<0?ru:player.cues[i].line;
      button.onclick=()=>{
        if(player.busy())return;
        word(en,ru,i<0);
        if(i>=0)original(i);
      };
      box.append(button);
    }
    lookup();
  }
  function original(i){
    if(i<0||!player.cues[i]||player.busy())return;
    if(player.mode===5)mode(2);
    player.practiceLine(i,1);
    if(!$('shText').hidden){
      $('shLinePanel').open=true;
      $('shWordNote').textContent='Фраза '+(i+1)+' · '+player.cues[i].line;
    }
    $('shPlayer').scrollIntoView({block:'start'});
  }
  function lookup(){
    const value=$('shEn').value.trim();
    $('yg').href=value?'https://youglish.com/pronounce/'+encodeURIComponent(value)+'/english':'https://youglish.com/';
    const button=$('shSayWord');
    button.hidden=!player.speech&&player.cues.length===0;
    button.disabled=!player.speech&&ShadowPhrases.locate(player.cues,value)<0;
    button.textContent=player.speech?'▶ Синтез речи':button.disabled&&value?'Нет в субтитрах':'▶ Из записи';
  }
  function word(en,ru,focus=true){
    $('shVocab').open=true;$('shEn').value=en;$('shRu').value=ru;$('shWordNote').textContent='';lookup();
    if(focus)$('shEn').focus();
  }
  $('shSayWord').onclick=()=>{
    const en=$('shEn').value.trim();
    if(!en){$('shEn').focus();return}
    if(player.busy())return;
    if(!player.speech){
      original(ShadowPhrases.locate(player.cues,en,player.index));
      return;
    }
    player.stop();
    if(!window.speechSynthesis){$('shWordNote').textContent='Синтез речи недоступен.';return}
    const u=new SpeechSynthesisUtterance(en);
    u.lang=L.language(item.accent);u.rate=player.rate;
    u.onstart=()=>mark('word');
    speechSynthesis.cancel();speechSynthesis.speak(u);
  };
  $('shWord').onsubmit=async e=>{
    e.preventDefault();
    const button=e.target.querySelector('button.primary'),en=$('shEn').value.trim(),ru=$('shRu').value.trim();
    if(!en)return;
    const selected=item;
    button.disabled=true;
    try{
      const result=await SM.addWord({en,ru,source:'shadowing',note:selected.title},user.id);
      if(result.ok)vocab.unshift({en,ru,id:result.id});
      if(item===selected)$('shWordNote').textContent=result.ok?'Сохранено в «Мои слова».':result.dup?'Уже есть в словаре.':'Не удалось сохранить. Попробуй ещё раз.';
    }catch{$('shWordNote').textContent='Проверь соединение и повтори.'}finally{button.disabled=false}
  };
  $('shEn').oninput=()=>{$('shWordNote').textContent='';lookup()};
  function closePodcast(){$('shPodcast')?.replaceChildren()}
  function sources(){
    $('shLinks').innerHTML=L.sources.map(([label,href,note,show],i)=>`<div class="sh-row">${external(href,label)}
      <span>${esc(note)}</span>${show?`<button data-show="${i}">Открыть плеер</button>`:''}</div>`).join('')+
      '<small>Плееры Apple Podcasts обновляются у издателя. Управляй выпуском в самом плеере. Автоповтор и подсветка тренажёра к нему не подключены.</small><div id="shPodcast"></div>';
    const videoButton=document.createElement('button');
    videoButton.textContent='Смотреть выпуски BBC';
    videoButton.onclick=()=>{
      pause();
      $('shSources').open=false;
      document.querySelector('[data-collection="bbc"]').click();
      $('library').scrollIntoView({block:'start'});
    };
    $('shLinks').firstElementChild.append(videoButton);
    $('shLinks').querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>{
      pause();
      const [, ,name,path]=L.sources[+b.dataset.show];
      $('shPodcast').innerHTML=`<iframe title="${esc(name)}" src="https://embed.podcasts.apple.com/gb/podcast/${path}" allow="encrypted-media; fullscreen"></iframe><button>Закрыть плеер</button>`;
      $('shPodcast').querySelector('button').onclick=closePodcast;
    });
    $('shSources').ontoggle=()=>{if(!$('shSources').open)closePodcast()};
  }
  function drawAssign(){
    if(!roster.length){
      $('shAssign').innerHTML='<p>Чтобы выдать материал, привяжи ученика в <a href="teacher-class.html">кабинете преподавателя</a>.</p>';return;
    }
    const student=$('shStudent')?.value||q.get('student');
    $('shAssign').innerHTML=`<form id="shGive"><h3>Назначить материал</h3>
      <div class="sh-row"><label>Ученик<select required id="shStudent">${option('','Выбери ученика')+roster.map(s=>option(s.student_id,s.name)).join('')}</select></label>
      <label>Срок<input type="date" id="shDue" min="${day()}"></label>
      <label>Комментарий<input id="shNote" maxlength="350"></label>
      <button class="primary">Назначить</button></div><small id="giveNote" role="status"></small></form>`;
    $('shStudent').value=student||'';
    let request;
    $('shGive').onsubmit=async e=>{
      e.preventDefault();
      const studentId=$('shStudent').value;
      if(!roster.some(s=>s.student_id===studentId))return;
      const form=e.target,button=form.querySelector('button'),note=form.querySelector('small');
      button.disabled=true;
      const clip=player.media&&(player.a>0||player.b!==player.end())?[player.a,player.b]:undefined;
      const meta=JSON.stringify({shadow:item.id,episode:item.rss,clip,selectionSummary:item.level+' · '+item.title+(clip?' · '+clip.map(clock).join('–'):''),
        due:$('shDue').value||null,msg:$('shNote').value.trim()});
      if(request?.meta!==meta||request.student!==studentId)request={meta,student:studentId,id:crypto.randomUUID()};
      try{
        const r=await SM.addHW(studentId,'shadowing',1,meta,{id:request.id,share:false});
        if(!r.ok)throw Error();
        note.innerHTML=`Материал назначен. <a href="teacher-class.html?s=${encodeURIComponent(studentId)}&hw=${encodeURIComponent(r.id)}">Карточка ученика →</a>`;
        form.oninput=()=>{button.disabled=false;note.textContent=''};
      }catch{note.textContent='Не получилось назначить. Проверь связь с учеником и повтори.';button.disabled=false}
    };
  }
  function drawHomework(){
    const box=$('shHomework');
    box.hidden=!hw;
    if(!hw)return;
    const meta=JSON.parse(hw.note);
    box.innerHTML=`<strong>Домашнее задание${meta.due?' · до '+esc(meta.due):''}</strong>
      <p>${esc(meta.msg)} ${esc(hw.feedback||'')}</p>
      ${['new','rework'].includes(hw.status)?`<form id="shSend">
        <label>Что ты заметил в речи? Запиши пример или вывод для учителя
          <input required minlength="3" maxlength="500" id="reflection"></label>
        <button class="primary">Сдать работу</button>
        <small role="status">Послушай материал и потренируйся. Преподаватель увидит комментарий, режимы и время практики. Аудио останется у тебя.</small></form>`:
      hw.status==='done'?'Принято':'На проверке'} · <a href="homework.html?hw=${encodeURIComponent(hw.id)}">К домашке</a>`;
    if($('shSend'))$('shSend').onsubmit=async e=>{
      e.preventDefault();
      const form=e.target,msg=form.querySelector('small'),button=form.querySelector('button');
      const reflection=$('reflection').value.trim(),task=hw,selected=item;
      if(reflection.length<3||player.busy()){msg.textContent='Заверши запись и добавь комментарий.';return}
      pause();
      const attempts=Object.values(history.records).filter(r=>r.hw===task.id&&r.item===selected.id&&r.started>=(Date.parse(task.reviewed_at)||0));
      const seconds=attempts.reduce((n,r)=>n+r.seconds,0);
      if(!attempts.some(r=>r.listened)||seconds<3){
        msg.textContent='Прослушай образец и повтори фразу, затем вернись к отправке.';return;
      }
      button.disabled=true;
      try{
        const current=(await SM.homeworkCards([task.id]))[0];
        if(current?.student_id!==user.id||current.status!==task.status||current.reviewed_at!==task.reviewed_at)throw Error();
        history.set('__homework:'+task.id,{reflection,seconds,recordings:attempts.reduce((n,r)=>n+r.recordings,0),
          modes:[...new Set(attempts.flatMap(r=>r.modes))].map(i=>L.modes[i][0]),item:selected.id});
        if(!(await history.flush()).ok||history.pending['__homework:'+task.id])throw Error();
        if(!(await SM.hwSubmit(task.id)).ok)throw Error();
        task.status='submitted';
        if(hw===task)drawHomework();
      }catch{button.disabled=false;msg.textContent='Отправка не подтверждена. Проверь соединение и статус домашки, затем повтори.'}
    };
  }
  async function episodes(){
    for(const url of [feed,'shadowing/voa.json']){
      try{
        const res=await fetch(url,{signal:AbortSignal.timeout(6500)});
        if(!res.ok)continue;
        const rows=(await res.json()).slice(0,1000).map(L.episode).filter(Boolean);
        if(!rows.length)continue;
        // Rotate the archive daily, including both audio and video near the top.
        const offset=Math.floor(Date.parse(day())/86400000);
        const feeds=[...new Set(rows.map(r=>r.show))].map(show=>rows.filter(r=>r.show===show));
        for(let i=0;i<Math.max(...feeds.map(f=>f.length));i++){
          for(const f of feeds)if(i<f.length){
            const row=f[(offset+i)%f.length];
            if(!items.has(row.id))items.set(row.id,row);
          }
        }
        $('feedNote').textContent=(url===feed?'VOA · RSS':'VOA · резервная подборка')+' · '+rows.length;
        results();return;
      }catch{}
    }
    $('feedNote').textContent='Нет связи с каталогом VOA. Уроки платформы доступны.';
  }
  choices('shLevel','Все уровни',Object.entries(L.levels).map(([k,[v]])=>[k,k+' · '+v]));
  choices('shGoal','Все цели',L.goals.map(g=>[g,g]));
  choices('shTopic','Все темы',[...new Set([...items.values()].map(i=>i.topic))].map(t=>[t,t]));
  choices('shAccent','Все акценты',Object.entries(L.accents));
  choices('shSpeaker','Все спикеры',[...new Set(videos.flatMap(v=>v.speakers||[]))].sort().map(name=>[name,name]));
  choices('shMinutes','',L.minutes.map(n=>[n,n+' мин']));
  choices('shMode','',L.modes.map(([label],i)=>[i,label]));
  $('shMinutes').value=10;
  document.addEventListener('keydown',e=>{
    if(view!=='practice'||!player||player.mode===5||e.repeat||e.altKey||e.ctrlKey||e.metaKey||
      e.target.closest('button, input, select, textarea, summary, audio, video, a'))return;
    if(e.code==='Space'){e.preventDefault();player.toggle()}
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault();
      const button=$(e.code==='ArrowLeft'?'shPrev':'shNext');
      if(!button.disabled)button.click();
    }
  });
  $('shMode').onchange=e=>{
    mode(+e.target.value);
    if(player.mode===4)$('shRecord').scrollIntoView({block:'nearest'});
  };
  $('shMinutes').onchange=()=>{showPlan();saveSettings()};
  $('shStart').onclick=()=>{
    if(running){pause();return}
    if(!ready||player.busy())return;
    closePodcast();
    mark('start');last=active=performance.now();
    $('shMinutes').disabled=true;running=true;
    $('shStart').textContent='Пауза';
    if(stage<0||elapsed>=stages[stage].seconds)nextStage();
    else if(stage===0||stage===2)player.play(player.speech?player.index:player.media.currentTime);
  };
  $('shFinish').onclick=()=>finish();
  function openResult(next){
    if(!next||player?.busy())return;
    select(next);
    $('shTitle').scrollIntoView({block:'nearest'});
  }
  $('shResults').onclick=e=>{
    const id=e.target.closest('[data-item]')?.dataset.item;
    if(id)openResult(items.get(id));
  };
  $('resetFilters').onclick=reset;
  document.querySelectorAll('.sh-filters select').forEach(s=>s.onchange=refresh);
  $('shSpeaker').onchange=()=>{
    if($('shSpeaker').value)$('shSearch').value='';
    refresh();
  };
  $('shSearch').oninput=refresh;
  $('shSearch').onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing||e.repeat||!normalize(e.target.value))return;
    e.preventDefault();
    e.target.blur();
    if(visible.length===1)openResult(visible[0]);
    else $('shResults').scrollIntoView({block:'nearest'});
  };
  if(mobile())$('library').addEventListener('toggle',()=>{
    if($('library').open)$('library').scrollIntoView({block:'start'});
  });
  $('shCollectionTools').onclick=e=>{
    const key=e.target.closest('[data-filter]')?.dataset.filter;
    if(!key||player.busy())return;
    if(Object.hasOwn(L.accents,key))$('shAccent').value=$('shAccent').value===key?'':key;
    else $('shKind').value=key;
    refresh();
    $('shResults').scrollIntoView({block:'nearest'});
  };
  $('shCollections').onclick=e=>{
    const kind=e.target.closest('[data-collection]')?.dataset.collection;
    if(kind===undefined||player.busy())return;
    for(const el of document.querySelectorAll('.sh-filters input,.sh-filters select'))el.value='';
    $('shKind').value=kind;
    refresh();
    if(kind&&visible.length&&visible.includes(item)&&!session&&!hw&&item!==visible[0]&&kind==='podcast')select(visible[0],null,false);
    if(!mobile()&&session)$('shResults').scrollIntoView({block:'nearest'});
    $('library').open=true;
    if(mobile())$('library').scrollIntoView({block:'start'});
  };
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>viewTab(b.dataset.view));
  $('studio').addEventListener('pointerdown',()=>{active=performance.now()});
  $('studio').addEventListener('keydown',()=>{active=performance.now()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&view==='practice')pause()});
  window.addEventListener('pagehide',()=>{pause();history.flush()});
  setInterval(tick,250);
  sources();
  if(mobile())$('library').open=false;
  const catalogue=episodes();
  const assigned=q.get('hw');
  const tasks=assigned?SM.myHW().catch(()=>[]):Promise.resolve([]);
  if(teacher)SM.myStudents().then(rows=>{roster=rows||[];if(item)drawAssign()}).catch(()=>{});
  SM.myWords().then(rows=>{vocab=rows.filter(w=>w.source==='shadowing');if(view==='history')drawHistory()}).catch(()=>{});
  async function initial(){
    await sync;
    const requested=q.get('collection');
    if(requested&&[...$('shKind').options].some(o=>o.value===requested))$('shKind').value=requested;
    if(q.get('item')?.startsWith('voa-')||['podcast','audio','video','saved'].includes(requested))await catalogue;
    const task=(await tasks).find(h=>h.id===assigned&&h.course==='shadowing');
    let target;
    if(task){
      const meta=JSON.parse(task.note);
      target=items.get(meta.shadow)||L.episode(meta.episode);
      if(target?.id!==meta.shadow)target=null;
      if(target)items.set(target.id,target);
    }
    const filtered=filters().list;
    const candidates=filtered.filter(i=>i.kind==='speech');
    const preferred=({'solutions-el':'A2','outcomes-beginner':'A1','speakout-a1':'A1','speakout-b1':'B1',
      'speakout-b1plus':'B1','speakout-b2plus':'B2','solutions-int':'B1'})[window.SM_COURSE?.id]||'A1';
    const preferredItems=candidates.filter(i=>i.level===preferred);
    const supported=!$('shLevel').value&&preferredItems.length?preferredItems:candidates.length?candidates:L.scripts;
    const native=filtered.filter(i=>!i.rss&&i.captions&&($('shLevel').value||i.level===preferred));
    const pool=native.length?native:supported;
    const suggested=requested&&filtered.length?filtered[0]:L.choose(pool,history.records,day());
    select(target||items.get(q.get('item'))||suggested,target?task:null,false);
    if(item.yt||item.captions){
      const at=visible.indexOf(item);
      if(at>=limit&&!item.rss){limit=at+1;results()}
      const row=$('shResults').querySelector('[aria-pressed="true"]');
      if(row)$('shResults').scrollTop=row.offsetTop-$('shResults').offsetTop;
    }
    if(assigned&&!target){$('shHomework').hidden=false;$('shHomework').textContent='Задание недоступно. Проверь список домашки. Открыта самостоятельная тренировка.'}
    $('shNav').hidden=false;viewTab('practice');
    if(requested&&mobile()&&!target&&!q.has('item'))$('library').open=true;
    if(mobile()&&q.has('item')&&!assigned&&item.captions){
      $('shTitle').scrollIntoView({block:'start'});
    }
  }
  initial().catch(error=>{console.error(error);$('oldSh').hidden=false});
}
window.ShadowStudio={start};
})();
