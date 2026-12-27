/* Student answers belong to the signed-in account, independently of teacher ink. */
(()=>{
 const COURSE='outcomes-beginner', bank=window.OUTCOMES_EXERCISES||{};
 let shownRecord='',workStore=null, user=null, ready=false, answers={}, dirty={}, timer, busy=false, active=null, enabled=true, role='student', checked=false, revealed=false, exerciseTrigger=null, exerciseZoom=1, fullSource=false;
 const status=s=>document.getElementById('courseworkStatus').textContent=s;
 const key=()=>`outcomes-work-v1:${user?.id||'guest'}`;
 const pageTasks=()=>bank[pageKey()]||[];
 const parse=s=>{try{return JSON.parse(s)||{}}catch{return {}}};
 function localSave(){workStore.capture(answers);answers=workStore.records;if(active)shownRecord=JSON.stringify(answers[active.id]||{});return workStore.localOK}
 function renderTasks(){
  const list=pageTasks(), visible=enabled&&['sb','wb','grammar'].includes(S.book);
  $('#wordCards').href=`?book=vocab&unit=${S.unit||S.lastUnit||1}`;$('#wordCards').onclick=ev=>{ev.preventDefault();OutcomesVocabulary.open(S.unit||S.lastUnit||1)};
  $('#exerciseHotspots').hidden=!visible;
  $('#exerciseHotspots').innerHTML=visible?list.map(e=>`<button class="exercisePin ${OutcomesGrader.isComplete(e.check,answers[e.id])?'done':''}" data-exercise="${e.id}" style="left:${(e.x+.005)*100}%;top:${e.y*100}%" aria-label="Открыть упражнение ${e.n}${OutcomesGrader.isComplete(e.check,answers[e.id])?', выполнено':''}">${e.n}${OutcomesGrader.isComplete(e.check,answers[e.id])?' ✓':''}</button>`).join(''):'';
  window.ExerciseSource.regions($('#exerciseHotspots'),list.map(e=>window.OUTCOMES_INTERACTIONS?.[e.id]?.box));
  $('#exerciseList').hidden=!visible;
  $('#exerciseList').innerHTML=visible?`<h3>Задания страницы</h3><p class="exerciseHelp">Нажмите на упражнение на странице или выберите задание ниже.</p>${list.length?list.map(e=>`<button data-exercise="${e.id}" class="exerciseRow"><span>№ ${e.n}</span><span>${esc(e.instruction)}</span><small>${workLabel(e)}</small></button>`).join(''):'<p>На этой странице нет упражнений.</p>'}<button id="workDownload">Скачать мои ответы</button>`:'';
  $$('[data-exercise]').forEach(b=>b.onclick=()=>openTask(list.find(e=>e.id===b.dataset.exercise)));
  if($('#workDownload'))$('#workDownload').onclick=download;
  window.OutcomesFocus?.home({book:S.book,unit:S.unit,answers,open:id=>{const entry=Object.entries(bank).find(([,tasks])=>tasks.some(e=>e.id===id));if(!entry)return;const task=entry[1].find(e=>e.id===id);saveDraft();active=null;if(S.id!==+entry[0].split(':')[1])go(+entry[0].split(':')[1]);openTask(task)}});
  focusHome();
 }
 function download(){const blob=new Blob([JSON.stringify({course:COURSE,answers},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='outcomes-my-answers.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function workLabel(e){const r=answers[e.id];if(r?.grade?.revision===e.check?.revision&&r.grade.total)return `${r.grade.correct}/${r.grade.total} верно${r.assisted?' · с подсказкой':''}`;return OutcomesGrader.isComplete(e.check,r)?'Выполнено':r?'Черновик':e.check?.mode==='items'?'Проверить':'Открыть'}
 function responseFields(e,record){
  if(e.responseMode==='oral')return record.values?.some(v=>String(v).trim())?`<details class="previousResponses"><summary>Мои прежние записи</summary><ol>${record.values.map(v=>`<li>${esc(v)}</li>`).join('')}</ol></details>`:'';
  const fields=e.check?.mode==='items'?e.check.items:Array.from({length:Math.max(e.count,record.values?.length||0)},(_,i)=>({label:e.responseLabels?.[i]||i+1})),ui=OutcomesInteractions.responseSpec(e,window.OUTCOMES_INTERACTIONS?.[e.id]);
  return fields.map((field,i)=>{const f=ui[i]||{kind:'text'},value=record.values?.[i]||'',long=e.kind==='writing'||field.self||field.soft||field.match==='set';if(field.given)return `<div class="responseField printedExample" id="response-${i}"><p><strong>${esc(field.label)} · Пример в книге</strong><br>${esc(field.given)}</p><input type="hidden" data-response="${i}" value="${esc(value)}"><small id="feedback-${i}" class="answerFeedback"></small></div>`;return `<div class="responseField" id="response-${i}" data-interaction="${f.kind}"><label for="answer-${i}">${esc(field.label||i+1)}${f.kind==='order'?' · Соберите предложение':f.kind==='match'?' · Найдите соответствие':''}</label>${f.prompt?`<p class="printedPrompt">${esc(f.prompt)}</p>`:''}${f.kind==='order'?`<div class="sentenceSlots" data-drop="${i}" data-sentence="${i}" role="group" aria-label="Предложение ${esc(field.label)}"></div><div class="wordPool" data-word-pool="${i}" role="group" aria-label="Слова для предложения ${esc(field.label)}"></div>`:''}${f.options?`<div class="exerciseChoices" role="group" aria-label="Варианты ответа ${esc(field.label)}">${f.options.map(o=>`<button type="button" data-choice="${esc(o.value)}" data-for="${i}" draggable="${f.kind==='match'||f.kind==='bank'}" aria-pressed="false">${esc(o.label)}</button>`).join('')}</div>`:''}${long?`<textarea id="answer-${i}" data-response="${i}"${f.kind==='bank'?' data-drop="'+i+'"':''} aria-label="Ответ ${esc(field.label)}" aria-describedby="feedback-${i}" rows="${e.kind==='writing'?5:2}" maxlength="10000">${esc(value)}</textarea>`:`<input type="${f.kind==='choice'||f.kind==='multi'?'hidden':'text'}" id="answer-${i}" data-response="${i}" data-drop="${i}" aria-label="Ответ ${esc(field.label)}" aria-describedby="feedback-${i}" value="${esc(value)}" autocomplete="off" spellcheck="false" maxlength="10000">`}<small id="feedback-${i}" class="answerFeedback"></small></div>`}).join('');
 }
 function cropExercise(){
  window.ExerciseSource.change($('.exerciseSource'),{zoom:exerciseZoom,full:fullSource});
  if(!active)return;const img=$('#exerciseImage');if(!img?.naturalWidth)return;
  const box=fullSource?[0,0,1,1]:window.OUTCOMES_INTERACTIONS?.[active.id]?.box||[0,0,1,1];
  const [x,y,w,h]=box,frame=$('#exerciseCrop'),width=frame.parentElement.clientWidth*exerciseZoom,full=width/w,height=full*img.naturalHeight/img.naturalWidth;
  Object.assign(frame.style,{width:width+'px',height:height*h+'px'});Object.assign(img.style,{width:full+'px',left:-full*x+'px',top:-height*y+'px'});
  $('#taskZoomReset').textContent=Math.round(exerciseZoom*100)+'%';$('#taskFullPage').textContent=fullSource?'Только задание':'Вся страница';$('#taskFullPage').setAttribute('aria-pressed',fullSource);
 }
 function taskSequence(){return allPages().filter(p=>!active||p.unit===active.unit).flatMap(p=>(bank[source()+':'+p.id]||[]).map(e=>({e,page:p.id})))}
 function navigateTask(delta){const tasks=taskSequence(),i=tasks.findIndex(t=>t.e.id===active?.id),next=tasks[i+delta];if(!next)return;saveDraft();active=null;if(next.page!==S.id)go(next.page);openTask(next.e)}
 function openTask(e){
  window.OutcomesPhotos?.clear();
  window.CourseFocus?.reset($('#modal'));
  if(!ready){toast('Дождитесь загрузки ответов.');return}if(!e)return;e=window.OutcomesFocus?.prepare(e)||e;shownRecord=JSON.stringify(answers[e.id]||{});if(e.answerMigration)answers[e.id]=OutcomesAnswerMigration.migrate(e,answers[e.id]);if(answers[e.id])answers[e.id]=OutcomesAnswerMigration.regrade(e,answers[e.id],OutcomesGrader);
  if(!$('#modal').open)exerciseTrigger=document.activeElement;$$('audio').filter(a=>a!==window.OutcomesAudio?.player).forEach(a=>a.pause());exerciseZoom=1;fullSource=false;active=e;const p=current(),record=answers[e.id]||{values:[],done:false},auto=e.check?.mode==='items',oral=e.responseMode==='oral';
  checked=Boolean(record.grade&&record.grade.revision===e.check?.revision);revealed=false;
  const tracks=OutcomesPractice.tracks(e,D,source(),p);
  const kinds=new Set(OutcomesInteractions.responseSpec(e,window.OUTCOMES_INTERACTIONS?.[e.id]).map(f=>f.kind));
  const interactionHelp=kinds.has('order')?'Нажимайте или перетаскивайте слова, чтобы собрать предложение. Нажмите слово в ответе, чтобы убрать его. ':kinds.has('match')||kinds.has('bank')?'Нажимайте на варианты или перетаскивайте их в поле ответа. ':kinds.has('choice')||kinds.has('multi')?'Выберите ответ кнопкой и нажмите «Проверить ответы». ':'';
  const help=oral?e.check.note:OutcomesPractice.isPersonal(e)?'Выполните задание по материалу страницы и отметьте шаги. Заметки можно оставить по желанию.':interactionHelp+(auto?(e.practice?.note||e.check.note||'Заполните ответы и нажмите «Проверить».'):(e.check.note||"У этого задания нет единственного правильного ответа. Запишите свой вариант и откройте самопроверку."));
  openModal(`${names[S.book]} · стр. ${p.page} · № ${e.n}`,`<nav class="exerciseTools" aria-label="Управление упражнением"><button id="taskPrev" ${taskSequence()[0]?.e.id===e.id?'disabled':''}>← Предыдущее</button><button id="taskNext" ${taskSequence().at(-1)?.e.id===e.id?'disabled':''}>Следующее →</button><button id="taskZoomOut" aria-label="Уменьшить задание">−</button><button id="taskZoomReset">100%</button><button id="taskZoomIn" aria-label="Увеличить задание">+</button><button id="taskFullPage" aria-pressed="false">Вся страница</button><button id="taskCurtain" aria-pressed="false">Скрыть задание</button></nav><div class="exerciseDialog"><section class="exerciseSource"><div id="exerciseCrop"><img id="exerciseImage" src="${p.image}" alt="${esc(names[S.book])}, страница ${p.page}, упражнение ${e.n}"></div><button id="taskUncover" hidden>Открыть задание</button></section><section class="responsePanel"><div class="checkType">${oral?'Без письменного ответа':auto?'Практика с проверкой':'Свободный ответ · самопроверка'}</div><h3>${esc(e.instruction)}</h3><p>${esc(help)}</p>${e.check?.items?.some(f=>f.soft)?'<p class="openAnswerNote">В ответах на вопросы возможны другие формулировки. Их можно сравнить с образцом; несовпадение не считается ошибкой.</p>':''}${tracks.map(m=>OutcomesAudio.html(m,`Аудио ${m.track}`,m.path)).join('')}<div id="responseFields">${responseFields(e,record)}</div>${record.answerHistory?.length?`<details class="previousResponses"><summary>Мои ответы до изменения задания</summary>${record.answerHistory.map(h=>`<ol>${h.values.map(v=>`<li>${esc(v)}</li>`).join('')}</ol>`).join('')}</details>`:''}${e.relatedAnswers&&answers[e.relatedAnswers]?.values?.some(v=>String(v).trim())?`<details open><summary>Мои ответы к предыдущему заданию</summary><p>${answers[e.relatedAnswers].values.map(esc).join(' · ')}</p></details>`:''}${e.partnerPage?`<a href="?book=${encodeURIComponent(e.partnerPage.book)}&page=${e.partnerPage.page}" target="_blank" rel="noopener">${esc(e.partnerPage.label)}</a>`:''}${auto||oral?'':'<button id="addResponse">+ Ещё ответ</button>'}<div class="checkActions"><button id="checkTask" ${oral?'hidden':''}>${auto?'Проверить ответы':'Самопроверка'}</button>${auto?'<button id="revealAnswers" hidden>Показать ответы</button>':''}<p id="checkSummary" class="checkSummary" role="status" aria-live="polite"></p></div><div id="selfCheck" hidden></div><label class="workDone" ${auto&&!e.check.items.some(f=>f.soft)?'hidden':''}><input type="checkbox" id="workDone" ${OutcomesGrader.isComplete(e.check,record)?'checked':''}> ${auto?'Я также проверил(а) свободные ответы':'Я выполнил(а) задание и проверил(а) себя'}</label><p id="taskSaveStatus" role="status"></p><button id="saveTask">Сохранить и закрыть</button></section></div>`);
  $('#modal').classList.add('outcomes-practice');$('#modal').classList.toggle('review-panel',e.responseMode==='panel');
  window.ExerciseSource.mount($('.exerciseSource'),e.id);$('#exerciseImage').onload=cropExercise;cropExercise();
  $('#taskPrev').onclick=()=>navigateTask(-1);$('#taskNext').onclick=()=>navigateTask(1);
  $('#taskFullPage').onclick=()=>{fullSource=!fullSource;cropExercise()};
  $('#taskZoomIn').onclick=()=>{exerciseZoom=Math.min(3,exerciseZoom+.25);cropExercise()};$('#taskZoomOut').onclick=()=>{exerciseZoom=Math.max(.5,exerciseZoom-.25);cropExercise()};$('#taskZoomReset').onclick=()=>{exerciseZoom=1;cropExercise()};
  const curtain=on=>{if($('.focus-document'))$('.focus-document').style.visibility=on?'hidden':'';$('#exerciseCrop').style.visibility=on?'hidden':'';$('#taskUncover').hidden=!on;$('#taskCurtain').setAttribute('aria-pressed',on)};
  $('#taskCurtain').onclick=()=>curtain($('#taskUncover').hidden);$('#taskUncover').onclick=()=>curtain(false);
  $$('.taskAudio').forEach(a=>{const controls=document.createElement('div');controls.className='taskAudioTools';controls.innerHTML='<label>Скорость <select aria-label="Скорость аудио"><option value=".75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option></select></label><button type="button" aria-pressed="false">Повтор</button>';a.after(controls);controls.querySelector('select').onchange=ev=>a.playbackRate=Number(ev.target.value);controls.querySelector('button').onclick=ev=>{a.loop=!a.loop;ev.target.setAttribute('aria-pressed',a.loop)};a.onplay=()=>$$('audio').forEach(other=>{if(other!==a)other.pause()})});
  OutcomesAudio.bind($('#modal'));for(const m of tracks){const host=$$('[data-lesson-audio]').find(el=>el.dataset.lessonAudio===m.path);if(host)OutcomesPractice.addTranscript(m.path,D,host);}
  const playing=window.OutcomesAudio?.current();if(playing&&!OutcomesAudio.player.paused&&!tracks.some(m=>m.path===playing.path)){const controls=document.createElement('div');controls.className='continuingAudio';controls.innerHTML=OutcomesAudio.html(playing,'Продолжается: '+playing.title,playing.src);$('.responsePanel').prepend(controls);OutcomesAudio.bind(controls)}
  bindResponses();$('#workDone').onchange=()=>saveDraft();
  // Reset only after an explicit confirmation. Keep the prior attempt available.
  const restart=document.createElement('details');restart.className='taskRestart';
  restart.innerHTML='<summary>Начать заново</summary><p>Очистить текущую попытку? Предыдущие ответы останутся доступны.</p><button type="button" data-restart>Да, начать заново</button><button type="button" data-cancel>Отмена</button>';
  $('.checkActions').after(restart);
  restart.querySelector('[data-cancel]').onclick=()=>{restart.open=false};
  restart.querySelector('[data-restart]').onclick=()=>{
   saveDraft();const id=active.id,old=answers[id]||{},task=active;
   const previousAttempt={values:old.values||[],practice:old.practice,photoPractice:old.photoPractice,grade:old.grade,done:old.done,assisted:old.assisted};
   const next={...old,values:[],practice:{},grade:null,done:false,assisted:false,previousAttempt,answerHistory:[...(old.answerHistory||[]),{values:old.values||[]}],updatedAt:Date.now()};
   delete next.photoPractice;answers[id]=next;dirty[id]=next;localSave();clearTimeout(timer);timer=setTimeout(flush,900);openTask(task);
  };
  if(answers[e.id]?.previousAttempt){
   const restore=document.createElement('button');restore.type='button';restore.textContent='Вернуть предыдущую попытку';
   restart.append(restore);restore.onclick=()=>{
    saveDraft();const id=active.id,current=answers[id],prior=current.previousAttempt,task=active;
    const next={...current,...prior,answerHistory:[...(current.answerHistory||[]),{values:current.values||[]}],updatedAt:Date.now()};
    delete next.previousAttempt;answers[id]=next;dirty[id]=next;localSave();clearTimeout(timer);timer=setTimeout(flush,900);openTask(task);
   };
  }
  if($('#addResponse'))$('#addResponse').onclick=()=>{saveDraft();const r=answers[e.id];r.values.push('');$('#responseFields').innerHTML=responseFields(e,r);bindResponses();OutcomesPractice.refresh()};
  $('#checkTask').onclick=checkTask;
  if($('#revealAnswers'))$('#revealAnswers').onclick=()=>{revealed=!revealed;checkTask()};
  $('#saveTask').onclick=async()=>{saveDraft();const saved=await flush();if(saved?.ok||!user)$('#modal').close()};
  liveView();renderLiveAnswers();
  const navigateTask=id=>{const next=taskSequence().find(t=>t.e.id===id);if(!next)return;saveDraft();active=null;if(next.page!==S.id)go(next.page);openTask(next.e)};OutcomesPractice.enhance({exercise:e,record,save:()=>saveDraft(),course:D,priorValues:answers[e.practice?.recall]?.values,navigate:navigateTask});window.OutcomesFocus?.mount({exercise:e,record,save:()=>saveDraft(),sequence:taskSequence(),navigate:navigateTask});if(checked&&auto)renderFeedback(OutcomesGrader.check(e.check,record.values));
  $('#modalTitle').tabIndex=-1;$('#modalTitle').focus({preventScroll:true});
  focusDialog();
  if($('#modal').classList.contains('cf-dialog'))window.ExerciseSource.controls($('.exerciseSource'));
  if(e.photoPractice){window.OutcomesPhotos.mount(e,record,saveDraft);window.ExerciseSource.controls($('.exerciseSource'));}
 }
 let skipDragClick=false;
 document.addEventListener('click',ev=>{if(skipDragClick){ev.preventDefault();ev.stopImmediatePropagation();skipDragClick=false}},true);
 function bindDrag(button,value,append){
  button.draggable=false;button.style.touchAction=$('#taskDrag')?.checked?'none':'pan-y';
  button.onpointerdown=ev=>{
   if(ev.button!==0||button.disabled||!$('#taskDrag')?.checked)return;const start=[ev.clientX,ev.clientY],task=active.id,index=+button.dataset.for;let moved=false,ghost=null;
   button.setPointerCapture(ev.pointerId);
   const clean=()=>{ghost?.remove();button.onpointermove=null;button.onpointerup=null;button.onpointercancel=null};
   button.onpointermove=move=>{if(Math.hypot(move.clientX-start[0],move.clientY-start[1])<6&&!moved)return;moved=true;move.preventDefault();if(!ghost){ghost=document.createElement('div');ghost.className='exerciseDragGhost';ghost.textContent=value;$('#modal').append(ghost)}ghost.style.left=move.clientX+12+'px';ghost.style.top=move.clientY+12+'px'};
   button.onpointerup=up=>{const target=document.elementFromPoint(up.clientX,up.clientY)?.closest('[data-drop]');if(button.hasPointerCapture(up.pointerId))button.releasePointerCapture(up.pointerId);clean();if(!moved)return;skipDragClick=true;setTimeout(()=>skipDragClick=false,0);if(active?.id===task&&target&&+target.dataset.drop===index)applyChoice(index,value,append)};
   button.onpointercancel=clean;
  };
 }
 function refreshWidgets(){
  if(!active)return;const ui=OutcomesInteractions.responseSpec(active,window.OUTCOMES_INTERACTIONS?.[active.id]);
  $$('[data-choice]').forEach(b=>{const i=+b.dataset.for,value=$(`[data-response="${i}"]`).value;b.setAttribute('aria-pressed',ui[i]?.kind==='multi'?OutcomesInteractions.selected(value,ui[i]).includes(b.dataset.choice):OutcomesGrader.normalize(value)===OutcomesGrader.normalize(b.dataset.choice))});
  ui.forEach((f,i)=>{if(f.kind!=='order')return;const input=$(`[data-response="${i}"]`),words=input.value.trim()?input.value.trim().split(/\s+/):[],remaining=[...words];
   $(`[data-sentence="${i}"]`).innerHTML=words.length?words.map((w,j)=>`<button type="button" data-remove="${j}" data-for="${i}" aria-label="Убрать слово ${esc(w)}">${esc(w)}</button>`).join(''):'<span>Нажимайте или перетаскивайте слова сюда</span>';
   $(`[data-word-pool="${i}"]`).innerHTML=OutcomesInteractions.shuffled(f.tokens,active.id+':'+i).map(t=>{const j=remaining.findIndex(w=>OutcomesInteractions.norm(w)===OutcomesInteractions.norm(t.text)),used=j>=0;if(used)remaining.splice(j,1);return `<button type="button" data-token="${esc(t.text)}" data-for="${i}" draggable="true" ${used?'disabled':''}>${esc(t.text)}</button>`}).join('');
  });
  $$('[data-token]').forEach(b=>{b.onclick=()=>applyChoice(+b.dataset.for,b.dataset.token,true);bindDrag(b,b.dataset.token,true)});
  $$('[data-remove]').forEach(b=>b.onclick=()=>{const i=+b.dataset.for,input=$(`[data-response="${i}"]`),words=input.value.trim().split(/\s+/);words.splice(+b.dataset.remove,1);input.value=words.join(' ');saveDraft();refreshWidgets();if(checked)checkTask();($(`[data-sentence="${i}"] button`)||$(`[data-word-pool="${i}"] button:not(:disabled)`)||input).focus({preventScroll:true})});
 }
 function applyChoice(i,value,append=false){const input=$(`[data-response="${i}"]`),ui=OutcomesInteractions.responseSpec(active,window.OUTCOMES_INTERACTIONS?.[active.id])[i];
  if(ui?.kind==='multi'){const selected=OutcomesInteractions.selected(input.value,ui);input.value=(selected.includes(value)?selected.filter(v=>v!==value):[...selected,value]).join(', ')}else input.value=append?[input.value.trim(),value].filter(Boolean).join(' '):value;
  saveDraft();refreshWidgets();if(checked)checkTask();if(append)($(`[data-word-pool="${i}"] button:not(:disabled)`)||input).focus({preventScroll:true});
 }
 function bindResponses(){
  $$('[data-response]').forEach(el=>{el.oninput=()=>{saveDraft();refreshWidgets()};el.onblur=()=>{if(checked&&active?.check?.mode==='items')checkTask()}});
  $$('[data-choice]').forEach(b=>{b.onclick=()=>applyChoice(+b.dataset.for,b.dataset.choice);if(b.getAttribute('draggable')==='true')bindDrag(b,b.dataset.choice,false)});
  $$('[data-drop]').forEach(el=>{el.ondragover=ev=>{if([...ev.dataTransfer.types].includes('application/x-outcomes'))ev.preventDefault()};el.ondrop=ev=>{ev.preventDefault();try{const d=JSON.parse(ev.dataTransfer.getData('application/x-outcomes'));if(d.id!==active.id||d.index!==+el.dataset.drop||typeof d.value!=='string')return;applyChoice(d.index,d.value,d.append)}catch{}}});
  refreshWidgets();
 }
 function keyText(field){if(field.self)return 'Ответ зависит от вас. Проверьте его по примеру на странице.';return Array.isArray(field.key)?field.key.join(' / '):field.key}
 function renderFeedback(grade){
  if(!active)return;
  grade.items.forEach((result,i)=>{const field=active.check.items[i],box=$(`#response-${i}`),input=box.querySelector('[data-response]'),feedback=$(`#feedback-${i}`);box.dataset.result=result;input.setAttribute('aria-invalid',result==='incorrect'?'true':'false');
  if(grade.parts?.[i])window.OutcomesPractice.partFeedback(i,grade.parts[i]);feedback.innerHTML=({correct:'✓ Верно',incorrect:'✕ Есть ошибка — попробуйте ещё раз',blank:'Заполните этот пункт',review:'Сравните свою формулировку с образцом',given:'Пример из учебника — заполнять не нужно'})[result]+((revealed||result==='review')?`<span class="answerKey">${field.self?'Самопроверка':field.soft?'Образец':'Ответ'}: ${esc(keyText(field))}</span>`:'')});
  const states=OutcomesGrader.statuses(grade),blanks=states.filter(v=>v==='blank').length,wrong=states.filter(v=>v==='incorrect').length;
  $('#checkSummary').textContent=grade.total?`${grade.correct} из ${grade.total} верно.${blanks?' Не заполнено: '+blanks+'.':''}${wrong?' Исправьте отмеченные пункты.':''}${grade.needsReview?' Свободные ответы сравните с образцом.':''}${grade.complete?' Всё верно!':''}`:wrong?'Исправьте отмеченные варианты.':blanks?'Остались незаполненные пункты.':'Сравните ответы с образцами. Другие верные формулировки тоже возможны.';
  $('#revealAnswers').hidden=blanks>0;$('#revealAnswers').textContent=revealed?'Скрыть ответы':'Показать ответы';
  window.OutcomesFocus?.sync();
  if(active.check.model&&revealed){$('#selfCheck').hidden=false;$('#selfCheck').innerHTML=`<h4>Пояснение к ключу</h4><p class="modelAnswer">${esc(active.check.model)}</p>`}
 }
 function checkTask(){
  if(!active)return;
  if(active.check?.mode!=='items'){
   if(active.practice?.classQuestions){
    const names=$$('[data-response]').slice(0,active.count).map(el=>el.value.trim().toLowerCase());
    if(names.includes('')||new Set(names).size!==active.count){
     $('#checkSummary').textContent='Для каждого вопроса выберите другого человека. Заполните все шесть вопросов.';
     return;
    }
    $('#checkSummary').textContent='';
   }
   if(!OutcomesPractice.isPersonal(active)&&!$$('[data-response]').some(el=>el.value.trim())){$('#checkSummary').textContent='Сначала запишите свой ответ.';return;}
   $('#selfCheck').hidden=false;$('#selfCheck').innerHTML=`${active.check?.model?`<h4>Образец для сравнения</h4><p class="modelAnswer">${esc(active.check.model)}</p>`:''}<h4>Проверьте себя</h4><ul><li>Ответили на все части задания?</li><li>Использовали слова и грамматику из примера на странице?</li><li>Проверили порядок слов, форму глагола и написание?</li>${/listen|repeat|practise|conversation/i.test(active.instruction)?'<li>Произнесли ответ вслух и сравнили с записью или примером?</li>':''}</ul><p>Это самопроверка. Автоматический балл за свободный ответ не выставляется.</p>`;$('#selfCheck').scrollIntoView({block:'nearest'});saveDraft();return;
  }
  checked=true;const grade={...OutcomesGrader.check(active.check,$$('[data-response]').map(el=>el.value)),revision:active.check.revision,checkedAt:Date.now(),revealed:revealed||Boolean(answers[active.id]?.assisted||answers[active.id]?.grade?.revealed)};
  renderFeedback(grade);saveDraft(grade);
 }
 function saveDraft(newGrade){
  if(!active||!ready||!$('#workDone'))return;
  const previous=answers[active.id]||{},values=active.responseMode==='oral'?(previous.values||[]):$$('[data-response]').map(el=>el.value),changed=JSON.stringify(values)!==JSON.stringify(previous.values||[]),auto=active.check?.mode==='items';
  const grade=newGrade?.mode?newGrade:(!changed&&previous.grade?.revision===active.check?.revision?previous.grade:null);
  const done=auto?(Boolean(grade)&&grade.correct===grade.total&&!grade.items.includes('blank')&&!grade.items.includes('incorrect')&&(!active.check.items.some(f=>f.soft)||$('#workDone').checked)):$('#workDone').checked;
  const record={...previous,book:active.book||source(),page:active.page||current().page,unit:active.unit||S.unit,exercise:active.n,values,done,grade,assisted:Boolean(previous.assisted||previous.grade?.revealed||grade?.revealed),updatedAt:Date.now()};
  if(previous.values?.length>values.length&&!previous.legacyValues)record.legacyValues=previous.values;
  if(window.OutcomesPhotos?.active())record.photoPractice=OutcomesPhotos.capture();
  if(window.OutcomesPractice){record.practice=OutcomesPractice.capture(previous.practice);record.assisted=Boolean(record.assisted||record.practice.helpUsed)}
  if(changed&&!newGrade?.mode){revealed=false;if($('#revealAnswers'))$('#revealAnswers').hidden=true;$('#selfCheck').hidden=true;$$('.responseField').forEach(el=>{delete el.dataset.result;el.querySelector('[data-response]').removeAttribute('aria-invalid')});$$('.answerFeedback').forEach(el=>el.textContent='');if($('#checkSummary'))$('#checkSummary').textContent=checked?'Ответ изменён. Проверим после выхода из поля.':'';}
  liveAnswer(record);
  answers[active.id]=record;dirty[active.id]=record;const saved=localSave();renderTasks();if($('#taskSaveStatus'))$('#taskSaveStatus').textContent=saved?(user?'Сохранено на устройстве. Синхронизация…':'Сохранено в этом браузере. Войдите для сохранения в аккаунте.'):'Не удалось сохранить. Скачайте ответы.';clearTimeout(timer);timer=setTimeout(flush,900);
 }
 async function flush(){return workStore?.flush()}
 $('#exerciseToggle').onclick=()=>{enabled=!enabled;$('#exerciseToggle').setAttribute('aria-pressed',enabled);renderTasks()};
 window.addEventListener('outcomes-page',renderTasks);window.addEventListener('online',flush);
 $('#modal').addEventListener('close',()=>{$$('.taskAudio').forEach(a=>a.pause());const trigger=exerciseTrigger?.isConnected?exerciseTrigger:$$('[data-exercise]').find(b=>b.dataset.exercise===exerciseTrigger?.dataset.exercise);$('#modal').classList.remove('review-panel','outcomes-practice');active=null;liveView();(trigger||$('#exerciseToggle')).focus({preventScroll:true})});
 window.addEventListener('resize',cropExercise);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
 $('#keys').hidden=true;
 async function init(){
  workStore=new CourseWorkStore({course:COURSE,legacy(u){try{return parse(localStorage.getItem(`outcomes-work-v1:${u?.id||'guest'}`))}catch{return {}}},onStatus:t=>{status(t);if($('#taskSaveStatus'))$('#taskSaveStatus').textContent=t},onAccountChange:()=>CourseWorkUI.accountChanged(),onChange(rows,change){answers=rows;if(ready&&change.remote){renderTasks();if(active&&$('#modal').open&&shownRecord!==JSON.stringify(rows[active.id]||{}))openTask(active)}}});
  await workStore.start();user=workStore.user;answers=workStore.records;CourseWorkUI.bind(workStore,()=>{saveDraft();return flush()});
  try{if(user){const profile=await SM.myProfile();role=profile?.role||'student'}}catch{}
  $('#keys').hidden=!['teacher','admin'].includes(role);$('#notesTab').hidden=!['teacher','admin'].includes(role);
  if(!['teacher','admin'].includes(role))$('#resources').onclick=()=>{openModal('Материалы ученика',`<p>Student’s Book, Workbook и словарь доступны через вкладки. Нажимайте номера заданий, чтобы записывать ответы.</p><p>В комплекте Workbook ©2019 (ISBN 9780357042243). Название архива «3ed» не меняет издание книги.</p><a href="resources/workbook.pdf" target="_blank" rel="noopener">Workbook PDF</a> · <a href="resources/vocabulary.pdf" target="_blank" rel="noopener">Vocabulary Builder PDF</a>`)};
  ready=true;renderTasks();const requested=params.get('exercise');if(requested){const e=pageTasks().find(e=>e.id===requested);if(e)openTask(e)}flush();liveSend({kind:"ready"});liveView();
 }
 // The room mediates transport; no student response is merged into the
 // teacher's coursework. Outside a room this adapter remains inactive.
 const liveRole=params.get('embedded')==='1'&&window.parent!==window?params.get('lessonRole'):null;
 let liveApplying=false,liveTimer,liveAnswerTimer,liveRemote=null,liveOnline=false;
 function liveSend(data){if(liveRole)parent.postMessage({type:'outcomes-lesson',...data},location.origin)}
 function liveView(){
  if(liveRole!=='t'||liveApplying||!ready)return;
  clearTimeout(liveTimer);liveTimer=setTimeout(()=>liveSend({kind:'view',book:S.book,page:S.id,exercise:active?.id||null}),80);
 }
 function liveAnswer(record){
  if(liveRole!=='s'||!active)return;
  const data={kind:'answers',exercise:active.id,values:record.values,checked:Boolean(record.grade),updatedAt:Date.now()};
  clearTimeout(liveAnswerTimer);liveAnswerTimer=setTimeout(()=>liveSend(data),120);
 }
 function renderLiveAnswers(){
  if(!liveRole||!active)return;
  let panel=$('#liveLessonAnswers');
  if(!panel){panel=document.createElement('section');panel.id='liveLessonAnswers';panel.className='liveLessonAnswers';$('.responsePanel').prepend(panel)}
  if(liveRole==='s'){panel.textContent=liveOnline?'Онлайн-урок · Учитель видит ваши ответы по мере ввода.':'Связь с уроком восстанавливается. Ответы сохраняются на устройстве.';return}
  const r=liveRemote?.exercise===active.id?liveRemote:null;
  panel.innerHTML='<h3>Ответы ученика · онлайн</h3><p>'+(!liveOnline?'Связь с уроком восстанавливается. Показаны последние полученные ответы.':r?'Обновляются по мере ввода.':'Ожидаем ответы ученика…')+'</p>';
  if(r){
   const grade=r.checked&&active.check?.mode==='items'?OutcomesGrader.check(active.check,r.values):null;
   const list=document.createElement('ol');
   r.values.forEach((value,i)=>{const li=document.createElement('li');li.textContent=(value||'—')+(grade?' · '+({correct:'✓ Верно',incorrect:'✕ Ошибка',blank:'Нет ответа',review:'Свободный ответ'}[grade.items[i]]||''):'');list.append(li)});panel.append(list);
  }
 }
 window.addEventListener('outcomes-page',()=>{if(active){saveDraft();active=null;$('#modal').close()}liveView()});
 window.addEventListener('message',ev=>{
  if(!liveRole||ev.origin!==location.origin||ev.source!==parent||ev.data?.type!=='outcomes-lesson')return;
  const d=ev.data;
  if(d.kind==='connection'){liveOnline=Boolean(d.online);renderLiveAnswers();return}
  if(d.kind==='snapshot'){if(active)liveAnswer(answers[active.id]||{values:[]});return}
  if(d.kind==='answers'&&liveRole==='t'){
   if(typeof d.exercise!=='string'||!Array.isArray(d.values)||d.values.length>200||d.values.some(v=>typeof v!=='string'||v.length>10000))return;
   liveRemote=d;renderLiveAnswers();return;
  }
  if(d.kind!=='view'||liveRole!=='s'||!ready||!names[d.book])return;
  const src=['grammar','reference'].includes(d.book)?'sb':d.book;
  if(!D.books[src]?.pages.some(p=>p.id===d.page))return;
  const task=(bank[src+':'+d.page]||[]).find(e=>e.id===d.exercise);
  if(d.exercise&&!task)return;
  if(S.book===d.book&&S.id===d.page&&active?.id===d.exercise){liveAnswer(answers[active.id]||{values:[]});return}
  liveApplying=true;
  try{
   saveDraft();S.book=d.book;S.id=d.page;
   // Avoid an asynchronous dialog close event wiping a newly opened task.
   active=null;render();
   if(task){openTask(task);liveAnswer(answers[task.id]||{values:[]})}
   else if($('#modal').open)$('#modal').close();
  }finally{liveApplying=false}
 });

 renderTasks();init();

 function focusTasks(){return allPages().filter(p=>p.unit===current().unit).flatMap(p=>(bank[source()+':'+p.id]||[]).map(e=>({id:e.id,label:e.n,title:e.instruction,page:p.page,done:OutcomesGrader.isComplete(e.check,answers[e.id]),hasAnswer:!!answers[e.id]?.values?.some(v=>String(v).trim())})));}
 function focusOpen(id){const p=allPages().find(p=>(bank[source()+':'+p.id]||[]).some(e=>e.id===id));if(!p)return;saveDraft();active=null;if(S.id!==p.id)go(p.id);openTask(bank[source()+':'+p.id].find(e=>e.id===id));}
 function focusHome(){if(!window.CourseFocus)return;const custom=(source()==='wb'&&current().unit===5)||!['sb','wb','grammar'].includes(S.book);const host=$('main'),old=host.querySelector('.cf-home');if(custom){if(old)old.hidden=true;host.querySelectorAll('.cf-book-surface').forEach(el=>el.classList.remove('cf-book-surface'));window.CourseQuests?.mount({course:'outcomes-beginner',book:S.book,page:current().page,host});return}CourseFocus.home({host,ready,page:current().page,course:'Outcomes Beginner',location:(source()==='wb'?'Workbook':'Student’s Book')+' · Unit '+current().unit,title:D.units[current().unit-1]||$('#title').textContent,items:focusTasks(),open:focusOpen,surfaces:[$('.heading'),$('.toolbar'),$('.workspace'),$('#thumbs')]});window.CourseQuests?.mount({course:'outcomes-beginner',book:S.book,page:current().page,host});}
 function focusDialog(){if(!window.CourseFocus||!active||window.OutcomesFocus?.config(active))return;CourseFocus.mount({dialog:$('#modal'),id:active.id,course:'Outcomes Beginner',title:'Exercise '+active.n,instruction:active.instruction,location:(source()==='wb'?'Workbook':'Student’s Book')+' · стр. '+active.page,tasks:focusTasks(),navigate:focusOpen,onClose:focusHome});}
})();
