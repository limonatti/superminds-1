(() => {
'use strict';
const D=window.FOCUS3,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const params=new URLSearchParams(location.search), NS='focus-3:responses:v1';
let book=['wb','ws'].includes(params.get('book'))?params.get('book'):'sb',unit=params.get('unit')||'1',page=null,active=null,user=null,responses={},storageKey='',ready=false,syncTimer,queue=Promise.resolve(),workStore=null;
const M=window.Focus3Marking;
const audioPath=t=>'media/'+(String(t).startsWith('4.')?'ws':'sb')+'-'+t+'.mp3';
// Keep one position per recording when the source list or an exercise is reopened.
const audioPositions=new Map();
const audioKey=a=>a.getAttribute('src')?new URL(a.getAttribute('src'),location.href).href:'';
function rememberAudio(){
 document.querySelectorAll('audio').forEach(a=>{
  const key=audioKey(a);if(key&&Number.isFinite(a.currentTime)&&a.currentTime>0&&!a.ended)audioPositions.set(key,a.currentTime);
  a.pause();
 });
}
document.addEventListener('timeupdate',e=>{
 const a=e.target;if(a instanceof HTMLMediaElement&&audioKey(a)&&!a.ended)audioPositions.set(audioKey(a),a.currentTime);
},true);
document.addEventListener('ended',e=>{if(e.target instanceof HTMLMediaElement)audioPositions.delete(audioKey(e.target));},true);
document.addEventListener('loadedmetadata',e=>{
 const a=e.target;if(!(a instanceof HTMLMediaElement))return;
 const pos=audioPositions.get(audioKey(a));if(pos>0&&pos<a.duration)a.currentTime=pos;
},true);
let audioLibrary;
function openAudioLibrary(){
 if(!audioLibrary){
  audioLibrary=document.createElement('dialog');audioLibrary.className='focus-audio-library';
  audioLibrary.setAttribute('aria-label','Аудиотека Focus 3');
  audioLibrary.innerHTML='<header><h2>Аудиотека</h2><button type="button" data-close-library aria-label="Закрыть аудиотеку">×</button></header><label>Запись <select aria-label="Выбрать запись"></select></label><audio controls preload="metadata"></audio><button type="button" data-repeat-library>Повторить</button>';
  document.body.append(audioLibrary);
  const select=audioLibrary.querySelector('select'),audio=audioLibrary.querySelector('audio');
  const load=()=>{if(!select.value)return;rememberAudio();audio.src=audioPath(select.value);audio.load();};
  select.onchange=load;
  audioLibrary.querySelector('[data-close-library]').onclick=()=>audioLibrary.close();
  audioLibrary.querySelector('[data-repeat-library]').onclick=()=>{audio.currentTime=0;audio.play().catch(()=>{});};
  audioLibrary.addEventListener('close',()=>{
   rememberAudio();
   document.querySelectorAll('#exerciseAudio audio').forEach(a=>{
    const pos=audioPositions.get(audioKey(a));if(pos>0&&a.readyState>=1&&pos<a.duration)a.currentTime=pos;
   });
  });
 }
 rememberAudio();
 const select=audioLibrary.querySelector('select'),audio=audioLibrary.querySelector('audio');
 const tracks=book==='wb'?D.tracks.wb:[...D.tracks.sb,...D.tracks.ws];
 select.replaceChildren(...tracks.map(t=>new Option('Трек '+t,t)));
 const wanted=active?.audioTracks?.[0]||page?.tracks?.[0]||tracks[0];
 if(wanted)select.value=wanted;
 audio.src=audioPath(select.value||tracks[0]);audio.load();audioLibrary.showModal();
}
document.addEventListener('play',e=>{
 const a=e.target;if(!(a instanceof HTMLMediaElement))return;
 document.querySelectorAll('audio').forEach(other=>{if(other!==a&&!other.paused)other.pause();});
 const pos=audioPositions.get(audioKey(a));if(pos>0&&a.currentTime===0&&pos<a.duration)a.currentTime=pos;
},true);
let shownRecord='',previousAnswers=[],homework=null,submitting=false,assigner=null;
const H=window.Focus3HW;H.setData(D);
const list=()=>D.pages.filter(p=>p.book===book&&String(p.unit)===String(unit));
function status(text){$('#saveStatus').textContent=text;}
function merge(a,b){const out={...a};Object.entries(b||{}).forEach(([k,v])=>{if(!out[k]||(v.updatedAt||0)>(out[k].updatedAt||0))out[k]=v;});return out;}
function persist(){if(workStore){workStore.capture(responses);responses=workStore.records;if(active)shownRecord=JSON.stringify(responses[active.id]||{});}renderProgress();}
function sync(){persist();return workStore.flush();}
function renderProgress(){renderHomework();const all=D.pages.filter(p=>p.unit===page?.unit).flatMap(p=>p.exercises);const done=all.filter(e=>(responses[e.id]?.values?.some(v=>v.trim())||responses[e.id]?.reflection?.trim()||responses[e.id]?.completed)).length;$('#progress').textContent=`Прогресс: ${done} из ${all.length} упражнений в этом разделе.`;}
function url(){const q=new URLSearchParams(location.search);q.set("book",book);q.set("unit",unit);q.set("page",page.page);q.delete("ex");return location.pathname+"?"+q;}
function render(){
 rememberAudio();
 if(!page||page.book!==book||String(page.unit)!==String(unit))page=list()[0];
 if(!page){unit='1';page=list()[0];}
 const nextUrl=new URL(url(),location.href);for(const key of ['embedded','lessonRole','hw'])if(params.has(key))nextUrl.searchParams.set(key,params.get(key));history.replaceState(null,'',nextUrl);
 $('#heading').textContent=unit==='extra'?(page.bank||'Дополнительные материалы'):(unit==='0'?'Intro Unit':`Unit ${unit} · ${D.units[Number(unit)]}`);
 $('#units').innerHTML=D.units.slice(1).map((t,n)=>{const i=n+1;return `<button data-unit="${i}" class="${String(i)===String(unit)?'active':''}" aria-pressed="${String(i)===String(unit)}">${i===0?'Intro':i+' · '+esc(t)}</button>`}).join('')+`<button data-unit="extra" aria-pressed="${unit==='extra'}">Reference & banks</button>`;
 $$('#units button').forEach(b=>b.onclick=()=>{unit=b.dataset.unit;page=null;render();});
 $$('[data-book]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.book===book));
 $('#pages').innerHTML=list().map(p=>`<option value="${p.id}" ${p.id===page.id?'selected':''}>${p.page} · ${esc(p.title)}</option>`).join('');
 $('#prev').disabled=list().indexOf(page)===0;$('#next').disabled=list().indexOf(page)===list().length-1;
 $('#pageImage').src=page.image;$('#pageImage').alt=`${book==='sb'?'Student’s Book':book==='ws'?'Word Store':'Workbook'}, страница ${page.page}`;$('#imageError').hidden=true;
 $('#hotspots').innerHTML=page.exercises.map(e=>`<button class="hotspot ${responses[e.id]?'done':''}" data-ex="${e.id}" style="left:${e.x*100}%;top:${e.y*100}%" aria-label="Открыть упражнение ${e.label}">${e.label}</button>`).join('');
 window.ExerciseSource.regions($('#hotspots'),page.exercises.map(e=>e.box));
 $('#exerciseList').innerHTML=page.exercises.length?page.exercises.map(e=>`<button class="exercise-link" data-ex="${e.id}">Упражнение ${e.label}<span>${responses[e.id]?'Есть ответ':e.marking.mode==='mixed'?'Проверка + свой ответ':e.answerSpec?.length?'Автопроверка':'Свой ответ'}</span></button>`).join(''):'<p>Справочная страница. Читай и увеличивай её в режиме презентации.</p>';
 $$('[data-ex]').forEach(b=>b.onclick=()=>assigner?.mode?assigner.toggle(b.dataset.ex):openExercise(b.dataset.ex));$('#count').textContent=page.exercises.length;window.Focus3Video?.render(page);
 $('#audio').innerHTML=page.tracks.length?page.tracks.map(t=>`<label>Трек ${esc(t)}<audio controls preload="none" src="${audioPath(t)}"></audio></label>`).join(''):'<p>Выбери аудио по номеру трека в учебнике.</p>';
 $('#allTracks').innerHTML='<option value="">Выбери трек</option>'+(book==='wb'?D.tracks.wb:[...D.tracks.sb,...D.tracks.ws]).map(t=>`<option value="${t}">${t.startsWith('4.')?'Wordlist':'SB'} · ${t}</option>`).join('');$('#libraryAudio').pause();$('#libraryAudio').removeAttribute('src');
 $('#curtain').hidden=true;$('#cover').setAttribute('aria-pressed','false');renderProgress();assigner?.refresh();
 focusHome();
}
function resizeCrop(){window.ExerciseSource.change($('#solutionOriginal'),{full:$('#fullPage').getAttribute('aria-pressed')==='true'});if(!active||!$('#exerciseImage').naturalWidth)return;const [x,y,w,h]=$('#fullPage').getAttribute('aria-pressed')==='true'?[0,0,1,1]:active.box;const width=$('#crop').clientWidth;const full=width/w;const height=full*$('#exerciseImage').naturalHeight/$('#exerciseImage').naturalWidth;$('#crop').style.height=`${height*h}px`;Object.assign($('#exerciseImage').style,{width:`${full}px`,left:`${-full*x}px`,top:`${-height*y}px`});}
function exerciseView(view){
 $('#exercise').dataset.view=view;
 $$('[data-exercise-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.exerciseView===view)));
}
$$('[data-exercise-view]').forEach(button=>button.onclick=()=>exerciseView(button.dataset.exerciseView));
function focusTaskSource(){
 const doc=$('#solutionOriginal .focus-document');if(!doc||doc.querySelector('.task-context'))return;
 const context=[...doc.children].filter(el=>el.matches('.focus-sheet[data-context="true"]'));if(!context.length)return;
 const details=document.createElement('details');details.className='task-context';details.open=$('#solutionOriginal').dataset.contextOpen==='true';
 const summary=document.createElement('summary');summary.textContent='Дополнительный материал из учебника';details.append(summary);
 for(const figure of context)details.append(figure);doc.append(details);
 details.addEventListener('toggle',()=>{$('#solutionOriginal').dataset.contextOpen=String(details.open);window.ExerciseSource.fit($('#solutionOriginal'));});
}
$('#solutionOriginal').addEventListener('exercise-source-render',focusTaskSource,true);
function openExercise(id){
 window.CourseFocus?.reset($('#exercise'));
 active=page.exercises.find(e=>e.id===id);if(!active||!ready)return;shownRecord=JSON.stringify(responses[active.id]||{});const q=new URL(location.href);q.searchParams.set('ex',id);history.replaceState(null,'',q);
 $('#exerciseTitle').textContent=`Упражнение ${active.label}`;$('#exerciseLocation').textContent=`${book==='sb'?'Student’s Book':book==='ws'?'Word Store':'Workbook'} · стр. ${page.page}`;
 rememberAudio();
 $('#exerciseAudio').innerHTML=(active.audioTracks||page.tracks).map(t=>`<label>Трек ${esc(t)}<audio controls preload="none" src="${audioPath(t)}"></audio></label>`).join('')+'<button type="button" class="focus-library-open">Аудиотека</button>';
 $('#exerciseAudio .focus-library-open').onclick=openAudioLibrary;$('#fullPage').setAttribute('aria-pressed','false');$('#exerciseImage').src=page.image;$('#exerciseImage').onload=resizeCrop;
 const restored=M.saved(active,responses[id]);previousAnswers=restored.previous;
 // The older number task omitted 313. Keep the existing last response with “3 or 4”.
 const order=active.legacySlotOrder;
 if(order && restored.values.length===order.length-1){
  restored.values=order.map(i=>i===null?'':restored.values[i]??'');
 }
 const vals=restored.values,spec=active.answerSpec||[],automatic=spec.length>0,mixed=active.marking.mode==='mixed';
 $('#instruction').textContent=active.marking.instruction||(automatic?'Впиши ответы в поля с номерами из задания. Несколько пропусков одного пункта разделяй запятой.':'Выполни задание по условию. Сохрани письменный ответ или заметки для устного ответа.');
 if(!active.nativeInteraction&&spec.some(f=>f.kind==='set'))$('#instruction').textContent+=' В полях «Список» разделяй ответы точкой с запятой; порядок не важен.';
 if(mixed)$('#instruction').textContent+=' Собственные примеры и объяснения запиши отдельно — их проверит преподаватель.';
 const printedLetters=window.ExercisePlay.sourceLetters(active.text);
 const allLetters=printedLetters.length>1&&automatic&&!spec.every(f=>f.accepted?.every(v=>/^(T|F)$/i.test(v)))&&spec.every(f=>f.kind!=='set'&&f.accepted.every(v=>/^[a-z]$/i.test(v)));
 $('#fields').innerHTML=active.responseMode==='oral'?'':automatic?spec.map((f,i)=>{
  const tf=f.kind!=='set'&&f.accepted.every(v=>/^(T|F|true|false|NG|not given)$/i.test(v));
  const choices=allLetters?printedLetters:tf?['T','F',...(/not given|not stated|doesn.t say|not mentioned/i.test(active.text)?['NG']:[])]:null;
  return `<label class="answer-row"><span>${esc(f.label)}${f.kind==='set'?'<small>Список</small>':''}</span>${choices?`<select data-answer aria-label="Ответ ${esc(f.label)}"><option value="">—</option>${choices.map(v=>`<option value="${v}" ${String(vals[i]||'').toLowerCase()===v.toLowerCase()?'selected':''}>${v}</option>`).join('')}</select>`:f.kind==='set'?`<textarea data-answer rows="2" maxlength="4000" aria-label="Ответ ${esc(f.label)}" placeholder="Ответы через ;" spellcheck="false">${esc(vals[i]||'')}</textarea>`:`<input data-answer aria-label="Ответ ${esc(f.label)}" value="${esc(vals[i]||'')}" maxlength="2000" autocomplete="off" spellcheck="false">`}</label>`;
 }).join(''):`<label for="written">Мой ответ</label><textarea id="written" data-answer maxlength="12000" placeholder="Напиши ответ…">${esc(vals[0]||'')}</textarea>`;
 window.FocusInteractions?.mount($('#fields'),active,vals,restored.reflection);
 if(mixed)$('#fields').insertAdjacentHTML('beforeend',`<label class="reflection-label" for="reflection">Объяснения и собственные примеры · проверяет преподаватель</label><textarea id="reflection" maxlength="12000" placeholder="Напиши свободную часть ответа…">${esc(restored.reflection)}</textarea>`);
 if(active.personalChoices)$('#fields').insertAdjacentHTML('beforeend',`<fieldset class="personal-choices"><legend>Верно для меня · без оценки</legend>${active.personalChoices.map((t,i)=>`<label><input type="checkbox" data-personal="${i}" ${(responses[id]?.personalChecks||[]).includes(i)?'checked':''}><span>Пункт ${i+1} — верно для меня</span></label>`).join('')}</fieldset>`);
 if(previousAnswers.length)$('#fields').insertAdjacentHTML('beforeend',`<details class="previous-answers"><summary>Ранее сохранённые ответы</summary><p>Поля задания уточнены. Твои предыдущие ответы сохранены; перенеси нужные в новые поля для проверки.</p>${previousAnswers.map(r=>`<ol>${r.values.map((v,i)=>`<li>${r.labels?.[i]?esc(r.labels[i])+': ':''}${esc(v||'—')}</li>`).join('')}</ol>${r.reflection?`<p>${esc(r.reflection)}</p>`:''}`).join('')}</details>`);
 $('#check').hidden=!automatic;$('#keyPanel').open=false;$('#keyText').textContent=active.key+(active.checkedTranscript?'\n\n'+(active.transcriptTitle||'Интервью')+' · '+active.audioTracks[0]+'\n'+active.checkedTranscript:'');$('#feedback').textContent='';
 $('#saveAnswer').textContent=active.responseMode==='oral'?(responses[id]?.completed?'Снять отметку выполнения':'Отметить выполнение'):'Сохранить ответ';if(active.responseMode==='oral')$('#saveAnswer').setAttribute('aria-pressed',String(!!responses[id]?.completed));else $('#saveAnswer').removeAttribute('aria-pressed');$('#resetAnswer').hidden=active.responseMode==='oral';updateKey();
 $$('[data-personal]').forEach(el=>el.addEventListener('change',()=>save(false)));
 $$('[data-answer],#reflection').forEach(el=>el.addEventListener('input',()=>{clearMarking();save(false);}));
 $('#solutionOriginal').dataset.contextOpen='false';
 window.ExerciseSource.columns($('#exercise'),$('#solutionColumns'),$('#solutionOriginal'),$('#solutionColumns .focus-responses'));window.ExerciseSource.mount($('#solutionOriginal'),active.id);if(!$('#exercise').open)$('#exercise').showModal();document.body.classList.add('focus-exercise-open');window.ExerciseSource.controls($('#solutionOriginal'));resizeCrop();updateAssignMarkers();
 // Every task opens with its own visible answer controls. Full-page scans
 // and the inline workbench must not push those controls below the task.
 window.ExercisePlay.attach({dialog:$('#exercise'),source:$('#solutionOriginal'),responses:$('#solutionColumns .focus-responses'),id:active.id,text:'',fields:[],native:true,reviewComplete:canReview});
 focusTaskSource();
 const panels=!$('#exercise .play-workbench');
 $('#exercise').classList.toggle('focus-task-panels',panels);$('#exerciseViews').hidden=!panels;exerciseView('answers');
 for(const selector of ['#solutionColumns','#solutionOriginal','#exerciseResponses'])$(selector).scrollTop=0;
 focusDialog();
}
function canReview(){
 const record=responses[active?.id];
 if(active?.reviewAllFields && (record?.values?.length!==active.responseFields.length ||
    !record.values.every(v=>String(v).trim())))return false;
 return M.canReveal(active,record);
}
function updateKey(){const allowed=canReview();$('#keyPanel').hidden=!allowed;$('#keyPanel').classList.toggle('play-key-locked',!allowed);if(!allowed)$('#keyPanel').open=false;}
function clearMarking(){$$('.answer-row').forEach(row=>{row.classList.remove('correct','incorrect');row.querySelector('.answer-result')?.remove();row.querySelector('[data-answer]')?.removeAttribute('aria-invalid');});$('#feedback').textContent='';}
function save(explicit){
 if(!active||!ready)return;
 if(active.responseMode==='oral'){persist();return;}
 const values=$$('[data-answer]').map(e=>e.value),old=responses[active.id];
 const personalChecks=$$('[data-personal]:checked').map(e=>Number(e.dataset.personal));
 const reflection=active.personalChoices?(personalChecks.length?personalChecks.map(i=>(i+1)+'. '+active.personalChoices[i]).join('\n'):'Личные утверждения не отмечены.'):$('#reflection')?.value||'';
 const score=old?.answerVersion===active.answerVersion&&JSON.stringify(old.values)===JSON.stringify(values)?old.score:undefined;
 responses[active.id]={values,score,checks:old?.checks||[],reflection,personalChecks,attempted:!!((explicit||old?.attempted&&JSON.stringify(old.values)===JSON.stringify(values))&&values.some(v=>v.trim())),previousAnswers,answerVersion:active.answerVersion,fieldLabels:(active.answerSpec?.length?active.answerSpec:active.responseFields||[]).map(f=>f.label),updatedAt:Date.now(),page:page.page,book,unit:page.unit,exercise:active.label};
 persist();clearTimeout(syncTimer);if(user)syncTimer=setTimeout(sync,1800);
 updateKey();
 if(explicit)$('#feedback').textContent=user?'Ответ сохранён. Синхронизация с аккаунтом…':'Ответ сохранён на этом устройстве.';
}
$('#answerForm').onsubmit=ev=>{
 ev.preventDefault();const spec=active?.answerSpec;if(!spec?.length){save(true);return;}
 const values=$$('[data-answer]').map(el=>el.value);save(false);
 if(values.some(v=>!v.trim())){$('#feedback').textContent='Сначала заполни все поля для автопроверки. Черновик сохранён.';return;}
 const results=values.map((v,i)=>M.checkField(v,spec[i])),correct=results.filter(Boolean).length;
 $$('.answer-row').forEach((row,i)=>{const ok=results[i];row.classList.toggle('correct',ok);row.classList.toggle('incorrect',!ok);row.querySelector('[data-answer]').setAttribute('aria-invalid',String(!ok));row.querySelector('.answer-result')?.remove();const result=document.createElement('span');result.className='answer-result';result.textContent=ok?'Верно':'Проверь ответ и форму записи';row.append(result);});
 $('#feedback').textContent=`${active.marking.mode==='mixed'?'Закрытая часть. ':''}Верно: ${correct} из ${values.length}.${active.marking.mode==='mixed'?' Свободную часть проверяет преподаватель.':''}`;
 responses[active.id].score={correct,total:values.length};updateKey();
 const checks=responses[active.id].checks||[],last=checks.at(-1);
 if(!last||last.answerVersion!==active.answerVersion||JSON.stringify(last.values)!==JSON.stringify(values))checks.push({checkedAt:Date.now(),answerVersion:active.answerVersion,labels:spec.map(f=>f.label),values:[...values],results});
 responses[active.id].checks=checks.slice(-10);persist();
 if(user)recordAttempts(values.map((answer,i)=>({course:'focus-3',unit:Number(page.unit)||0,section:(book==='wb'?'workbook':'lesson')+':focus',ex_index:M.attemptIndex(active.id,spec[i].label),question:`${book.toUpperCase()} p.${page.page} ex.${active.label}, ${spec[i].label}`,answer,correct:results[i]}))).catch(()=>{});
};
async function recordAttempts(rows){const current=await SM.getUser();if(current?.id!==user?.id){status('Аккаунт изменился. Обнови страницу перед продолжением.');return {ok:false};}return SM.saveHwAttempts(rows);}
$('#fullPage').onclick=()=>{$('#fullPage').setAttribute('aria-pressed',$('#fullPage').getAttribute('aria-pressed')!=='true');resizeCrop();};
$('#saveAnswer').onclick=()=>{if(active?.responseMode==='oral'){
 const done=!responses[active.id]?.completed;
 responses[active.id]={values:done?['Устно выполнено']:[],completed:done,answerVersion:active.answerVersion,fieldLabels:['Устное задание'],previousAnswers,updatedAt:Date.now(),page:page.page,book,unit:page.unit,exercise:active.label};persist();sync();openExercise(active.id);
 }else{save(true);sync()}};
$('#resetAnswer').onclick=()=>{if(!active)return;responses[active.id]={values:[],personalChecks:[],reflection:'',previousAnswers,checks:responses[active.id]?.checks||[],answerVersion:active.answerVersion,updatedAt:Date.now(),page:page.page,book,unit:page.unit,exercise:active.label};persist();sync();openExercise(active.id);};$('#close').onclick=()=>$('#exercise').close();$('#exercise').addEventListener('close',()=>{rememberAudio();document.body.classList.remove('focus-exercise-open');active=null;render();});
$('#pages').onchange=ev=>{page=list().find(p=>p.id===ev.target.value);render();};
for(const [id,dir] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{page=list()[list().indexOf(page)+dir]||page;render();};
$$('[data-book]').forEach(b=>b.onclick=()=>{book=b.dataset.book;page=null;render();});
$('#zoom').onchange=ev=>$('#paper').style.width=Number(ev.target.value)*100+'%';
$('#cover').onclick=()=>{const hide=!$('#curtain').hidden;$('#curtain').hidden=hide;$('#cover').setAttribute('aria-pressed',String(!hide));};$('#uncover').onclick=()=>{$('#curtain').hidden=true;$('#cover').setAttribute('aria-pressed','false');};
$('#allTracks').onchange=ev=>{if(ev.target.value){rememberAudio();$('#libraryAudio').src=audioPath(ev.target.value);$('#libraryAudio').play().catch(()=>{});}};
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);status('Ссылка на страницу скопирована');}catch{status('Скопируй адрес страницы из строки браузера');}};
$('#present').onclick=async()=>{const on=document.body.classList.toggle('present');$('#present').setAttribute('aria-pressed',on);try{if(on)await document.documentElement.requestFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();}catch{}};
$('#sync').onclick=sync;
$('#export').onclick=()=>{const data=JSON.stringify({course:'Focus 3 2nd edition',responses},null,2);const href=URL.createObjectURL(new Blob([data],{type:'application/json'}));const a=document.createElement('a');a.href=href;a.download='focus-3-answers.json';a.click();setTimeout(()=>URL.revokeObjectURL(href),1000);};
$('#pageImage').onerror=()=>$('#imageError').hidden=false;$('#retryImage').onclick=()=>{$('#pageImage').src=page.image+'?retry='+Date.now();$('#imageError').hidden=true;};
window.addEventListener('online',sync);window.addEventListener('resize',resizeCrop);document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){document.body.classList.remove('present');$('#present').setAttribute('aria-pressed','false');}});
document.addEventListener('play',ev=>{if(ev.target.tagName==='AUDIO')$$('audio').forEach(a=>{if(a!==ev.target)a.pause();});},true);
function updateAssignMarkers(){
 const choosing=!!assigner?.mode;
 $$('[data-ex]').forEach(b=>{const e=page?.exercises.find(e=>e.id===b.dataset.ex);if(!e)return;
  const picked=choosing&&assigner.has(e.id);b.classList.toggle('assign-selected',picked);b.classList.toggle('assign-choosing',choosing);
  b.setAttribute('aria-label',`${choosing?'Выбрать':'Открыть'} упражнение ${e.label}`);
  if(choosing)b.setAttribute('aria-pressed',String(picked));else b.removeAttribute('aria-pressed');
  const span=b.matches('.exercise-link')?b.querySelector('span'):null;if(span)span.textContent=choosing?(picked?'✓ Выбрано':'Выбрать'):(responses[e.id]?'Есть ответ':e.marking.mode==='mixed'?'Проверка + свой ответ':e.answerSpec?.length?'Автопроверка':'Свой ответ');
 });
 $('#assignExercise').hidden=!assigner?.allowed;
 $('#assignExercise').textContent=active&&assigner?.has(active.id)?'Убрать из домашки':'В домашку';
}
$('#assignExercise').onclick=()=>{if(active&&assigner?.allowed){assigner.toggle(active.id,true);$('#exercise').close();}};
function renderHomework(){
 if(!homework)return;
 const ids=H.ids(homework),meta=H.meta(homework),finished=['submitted','done'].includes(homework.status||(homework.done?'done':'new')),done=ids.filter(id=>!H.readiness(id,responses[id])).length;
 $('#assignment').hidden=false;
 $('#assignment').innerHTML=`<h2>Домашнее задание · ${ids.length} упр.</h2><p>${esc(meta.msg||'Выполни назначенные упражнения и отправь ответы преподавателю.')}</p>${meta.due?`<p>Срок: ${esc(meta.due)}</p>`:''}${homework.feedback?`<p>Комментарий преподавателя: ${esc(homework.feedback)}</p>`:''}<div class="sh-links">${ids.map(id=>`<a href="${esc('../'+H.link(id,homework.id))}">${esc(H.label(id))} · ${esc(H.readiness(id,responses[id])||'Готово')}</a>`).join('')}</div><p>Готово к отправке: ${done} из ${ids.length}. Ошибки не мешают отправить работу.</p><button id="submitHomework" ${finished||submitting?'disabled':''}>${submitting?'Отправляю…':finished?'Работа отправлена':'Отправить преподавателю'}</button><p id="homeworkStatus" role="status"></p>`;
 $('#submitHomework').onclick=submitHomework;
}
async function submitHomework(){
 if(!homework||submitting)return;
 let shot;try{shot=H.snapshot(homework,responses);}catch(e){$('#homeworkStatus').textContent=e.message;return;}
 submitting=true;renderHomework();
 try{
  const current=await SM.getUser();if(!current||current.id!==user?.id)throw Error('Аккаунт изменился. Обнови страницу.');
  // Save the exact submitted answers before changing the assignment status.
  responses[H.snapshotKey(homework.id)]=shot;persist();clearTimeout(syncTimer);
  const saved=await sync();if(!saved?.ok)throw Error('Не удалось синхронизировать ответы. Работа не отправлена; повтори попытку.');
  const result=await SM.hwSubmit(homework.id);if(!result?.ok)throw Error(result?.error||'Не удалось отправить работу. Повтори попытку.');
  homework.status='submitted';submitting=false;renderHomework();$('#homeworkStatus').textContent='Работа отправлена. Преподаватель увидит ответы и результаты проверки.';
 }catch(e){submitting=false;renderHomework();$('#homeworkStatus').textContent=e.message;}
}
async function loadHomework(){
 if(!params.get('hw'))return;
 $('#assignment').hidden=false;
 try{if(!user)throw Error('Войди в аккаунт ученика, чтобы открыть назначенную домашку.');
  const assignments=await SM.myHW();homework=assignments.find(h=>String(h.id)===params.get('hw')&&H.ids(h).length);
  if(!homework)throw Error('Эта домашка не найдена в твоём аккаунте. Открой её из раздела «Моя домашка».');renderHomework();
 }catch(e){$('#assignment').textContent=e.message;}
}
(async()=>{
 workStore=new CourseWorkStore({course:"focus-3",legacy(u){try{return JSON.parse(localStorage.getItem(NS+':'+(u?.id||'guest'))||'{}')}catch{return {}}},onStatus:status,onAccountChange:()=>CourseWorkUI.accountChanged(),onChange(rows,change){responses=rows;if(ready&&change.remote){renderProgress();if(active&&$('#exercise').open&&shownRecord!==JSON.stringify(rows[active.id]||{}))openExercise(active.id);}}});
 await workStore.start();user=workStore.user;responses=workStore.records;storageKey=workStore.key();CourseWorkUI.bind(workStore,()=>{
  const complete=active?.reviewAfterSave && $('#exercise').open &&
   active.responseFields?.length && $$('[data-answer]').length===active.responseFields.length &&
   $$('[data-answer]').every(input=>input.value.trim());
  save(!!complete);return sync();
 });
 ready=true;page=params.has('page')?D.pages.find(p=>p.book===book&&p.page===Number(params.get('page'))):null;if(page)unit=String(page.unit);render();persist();assigner=window.Focus3Assign.create({getUser:()=>user,getPage:()=>page,onChange:updateAssignMarkers});assigner.init();await loadHomework();const wanted=params.get('ex');if(wanted&&page.exercises.some(e=>e.id===wanted))openExercise(wanted);})();
function renderMaterials(){const category=$('#resourceCategory').value,query=$('#resourceSearch').value.toLowerCase();$('#resourceList').innerHTML=D.resources.filter(r=>r.category===category&&r.title.toLowerCase().includes(query)).map(r=>`<a class="resource" href="${esc(r.path)}" target="_blank" rel="noopener">${esc(r.title)} ↗</a>`).join('')||'<p>Материалов по этому запросу нет.</p>';}
$('#materials').onclick=()=>{renderMaterials();$('#materialsDialog').showModal();};$('#closeMaterials').onclick=()=>$('#materialsDialog').close();$('#resourceCategory').onchange=renderMaterials;$('#resourceSearch').oninput=renderMaterials;
window.LiveCourse?.connect({
 course:'focus-3',
 view:()=>ready&&page?{book,page:page.page,exercise:$('#exercise').open?active?.id||null:null}:null,
 apply(v){const target=D.pages.find(p=>p.book===v.book&&p.page===v.page);if(!target||v.exercise&&!target.exercises.some(e=>e.id===v.exercise))return;
  book=v.book;page=target;unit=String(page.unit);render();if(v.exercise)openExercise(v.exercise);else if($('#exercise').open)$('#exercise').close();},
 host:()=>$('#exercise').open?$('#answerForm'):null,
 answer(){if(!active||!$('#exercise').open)return null;const r=responses[active.id]||{},values=r.values||[];return {exercise:active.id,items:values.map((text,i)=>({label:String(active.answerSpec?.[i]?.label||active.responseFields?.[i]?.label||i+1),text,result:r.score?(M.checkField(text,active.answerSpec[i])?'✓ Верно':'✕ Ошибка'):''})).concat(r.reflection?[{label:'Свободная часть',text:r.reflection}]:[],r.completed?[{label:'Устное задание',text:'Отмечено выполненным'}]:[])};}
});


function focusTasks(){return D.pages.filter(p=>p.book===book&&String(p.unit)===String(unit)).flatMap(p=>p.exercises.map(e=>{const r=responses[e.id];return {id:e.id,label:e.label,title:CourseFocus.title(e),page:p.page,done:!!(r?.completed||r?.score&&r.score.correct===r.score.total),hasAnswer:!!r?.values?.some(v=>String(v).trim())}}));}
function focusOpen(id){const p=D.pages.find(p=>p.exercises.some(e=>e.id===id));if(!p)return;book=p.book;unit=String(p.unit);page=p;render();openExercise(id);}
function focusHome(){if(!window.CourseFocus)return;CourseFocus.home({host:$('main'),course:'Focus 3',location:(book==='sb'?'Student’s Book':book==='ws'?'Word Store':'Workbook')+' · '+(unit==='extra'?'Reference':'Unit '+unit),title:$('#heading').textContent,page:page.page,items:focusTasks(),open:focusOpen,surfaces:[$('.toolbar'),$('.workspace'),$('.intro')]});const home=$('.cf-home');if(home&&!home.querySelector('.focus-library-open')){
 const b=document.createElement('button');b.type='button';b.className='focus-library-open';b.textContent='Аудиотека';b.onclick=openAudioLibrary;home.append(b);
 }focusVocabularyLinks();window.CourseQuests?.mount({course:'focus-3',book,page:page.page,host:$('main')});}
function focusVocabularyLinks(){
 const lessons={6:['1.2','Grammar'],7:['1.3','Listening'],8:['1.4','Reading'],9:['1.4','Reading'],10:['1.5','Grammar'],11:['1.6','Use of English']};
 const lessonFor=p=>book==='sb'?lessons[p]:null;
 const setLink=(link,lesson)=>{link.href='lesson-kit/vocabulary-6-11.html?lesson='+lesson[0];link.textContent='Слова урока '+lesson[0]+' · '+lesson[1]+' →';};
 let current=$('#lessonVocabularyLink');
 if(!current){current=document.createElement('a');current.id='lessonVocabularyLink';$('.intro-actions').prepend(current);}
 const selected=lessonFor(page.page);current.hidden=!selected;if(selected)setLink(current,selected);
 $$('.cf-home-list > [data-cf-home-page]').forEach(group=>{
  const lesson=lessonFor(group.dataset.cfHomePage);if(!lesson)return;
  const link=document.createElement('a');link.className='resource';setLink(link,lesson);group.children[0].after(link);
 });
}
function focusDialog(){if(!window.CourseFocus||!active)return;CourseFocus.mount({dialog:$('#exercise'),id:active.id,course:'Focus 3',title:'Exercise '+active.label,instruction:CourseFocus.instruction(active),location:$('#exerciseLocation').textContent,tasks:focusTasks(),navigate:focusOpen,onClose:focusHome,model:window.COURSE_FOCUS_MODELS?.[active.id],fieldLabels:(active.answerSpec?.length?active.answerSpec:active.responseFields||[]).map(f=>f.label),fieldKinds:(active.answerSpec||[]).map(f=>f.kind),checkItem:(i,value)=>active.answerSpec?.[i]?M.checkField(value,active.answerSpec[i]):null,singleChoice:active.interaction?.type==='choices'||active.activity?.kind==='choice',bankTyping:active.interaction?.type==='bank'});}
})();
