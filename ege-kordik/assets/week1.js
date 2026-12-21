/* The source-based weeks use the shared CourseFocus player. All teacher material comes from RLS. */
(async function(){
'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const COURSE='ege-kordik', dialog=$('exercise');
const week=document.body.dataset.week==='2'?'week2':'week1';
let RESOURCE='ege-kordik-intensive-20261209';
let data,store,si=0,bi=0,privateData=null,teacherMode=false,students=[],selectedStudent=null,recording=null,epoch=0,renderEpoch=0,workbench=null,sourceReader=null;
const session=()=>data.sessions[si], block=()=>session().blocks[bi];
const lastSessionByKind={lesson:'lesson2-intensive',homework:'hw-tue-intensive'};
const sessionNumber=s=>s.displayNumber||s.id.replace(/^(lesson|hw)/,'').toUpperCase();
const sessionName=s=>(s.kind==='lesson'?'урок ':'домашку ')+sessionNumber(s);
const records=()=>selectedStudent?(selectedStudent.data?.__coursework?.[COURSE]||{}):store.records;
const record=()=>records()[block().id]||{}, state=()=>record().state||{};
const readOnly=()=>!!selectedStudent;
const count=s=>(String(s||'').match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).length;
const valueList=s=>[...(block().fields||[]).map(f=>(s.answers||{})[f.id]||''),...(s.text?[s.text]:[])];
function put(s,extra={}){
 if(readOnly())return;
 const b=block(),old=record();
 store.set(b.id,{...old,unit:week+'-'+session().id,book:'sb',section:session().title,exercise:b.id,label:b.title,source:b.source||'',fieldLabels:(b.fields||[]).map(f=>f.label),state:s,values:valueList(s),...extra});
}
function edit(s){put(s,{done:false,results:[],score:null,grades:{}});clearFeedback();}
function clearFeedback(){ $('feedback').textContent='';document.querySelectorAll('.field-result').forEach(e=>{e.textContent='';e.className='field-result'}); }
function url(){const u=new URL(location);u.searchParams.set('session',session().id);u.searchParams.delete('section');if(dialog.open)u.searchParams.set('task',block().id);else u.searchParams.delete('task');history.replaceState(null,'',u);}
function selectSession(id,scroll=false){
 const next=data.sessions.findIndex(s=>s.id===id);if(next<0||!mayLeave())return;
 si=next;bi=0;lastSessionByKind[session().kind]=id;$('main').classList.remove('cf-book-mode');url();home();
 if(scroll){$('main').scrollIntoView({block:'start'});$('main').focus({preventScroll:true});}
}
function buildSessionLibrary(){
 for(const kind of ['lesson','homework']){
  const groups=new Map();for(const s of data.sessions.filter(s=>s.kind===kind&&!s.hidden)){const key=s.group||s.id.replace(/[ab]$/,'');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(s);}
  $(kind==='lesson'?'lessonCards':'homeworkCards').innerHTML=[...groups.values()].map(group=>{
   const first=group[0],number=sessionNumber(first).replace(/[AB]$/,''),label=kind==='lesson'?'Урок':'Домашка';
   return `<article class="session-card"><h3>${label} ${number}</h3><p class="session-meta">${esc(first.day)} · ${first.duration} минут</p>${group.length>1?'<p class="session-choice-note">Выполни один вариант, который выбрала Ася: A или B.</p>':''}${group.map(s=>`<div class="session-option" data-session-id="${esc(s.id)}"><h4>${group.length>1?'Вариант '+sessionNumber(s).slice(-1)+' · ':''}${esc(s.title.replace(/^[^.]+\.\s*/,''))}</h4><div class="session-card-actions"><button type="button" data-session-open="${esc(s.id)}">Открыть ${sessionName(s)}</button><button type="button" data-session-print="${esc(s.id)}">Распечатать ${sessionName(s)}</button></div><span class="session-open-marker" hidden>Сейчас открыто ↓</span></div>`).join('')}</article>`;
  }).join('');
 }
 for(const button of document.querySelectorAll('[data-session-open]'))button.onclick=()=>selectSession(button.dataset.sessionOpen,true);
 for(const button of document.querySelectorAll('[data-session-print]'))button.onclick=()=>{const s=data.sessions.find(x=>x.id===button.dataset.sessionPrint);printBlocks(s.blocks,s.title,s.intro)};
 for(const button of document.querySelectorAll('[data-session-kind]'))button.onclick=()=>selectSession(lastSessionByKind[button.dataset.sessionKind]);
 $('sessionLibrary').hidden=false;
}
function updateSessionLibrary(){
 const s=session(),isLesson=s.kind==='lesson';lastSessionByKind[s.kind]=s.id;
 $('lessonSessions').hidden=!isLesson;$('homeworkSessions').hidden=isLesson;
 for(const button of document.querySelectorAll('[data-session-kind]'))button.setAttribute('aria-pressed',String(button.dataset.sessionKind===s.kind));
 for(const option of document.querySelectorAll('[data-session-id]')){
  const current=option.dataset.sessionId===s.id;option.classList.toggle('is-current',current);option.querySelector('.session-open-marker').hidden=!current;option.querySelector('[data-session-open]').setAttribute('aria-current',String(current));
 }
 $('selectedSessionLabel').textContent=(isLesson?'Для урока · ':'Домашка · ')+s.title;
 $('printSession').textContent='Распечатать '+sessionName(s);$('printSession').disabled=false;
 $('copySessionLink').textContent=isLesson?'Скопировать ссылку на урок':'Скопировать ссылку на домашку';$('copySessionLink').disabled=false;
}
function home(){
 const s=session();
 updateSessionLibrary();
 if(s.sourceDriven&&s.blocks.some(b=>b.sourceView?.sources?.length)){sourceHome(s);return;}
 sourceReader?.destroy();sourceReader=null;
 if(s.intensive){studioHome(s);return;}
 CourseFocus.home({host:$('main'),course:'Английский к ЕГЭ',location:'Неделя 1 · '+s.day+' · '+s.duration+' минут',title:s.title,ready:!!store&&store.user!==undefined,
 units:[],
 items:s.blocks.map((b,i)=>({id:b.id,label:b.time||String(i+1),title:b.title,kind:[b.source,b.minutes?b.minutes+' мин':''].filter(Boolean).join(' · '),page:'',done:!!records()[b.id]?.done,hasAnswer:!!records()[b.id]?.values?.some(v=>String(v).trim())})),
 surfaces:[$('materials')],open:id=>openBlock(id)});
 const desc=document.querySelector('.cf-home-description');if(desc)desc.textContent=s.intro||'Выберите задание и занимайтесь в своём темпе.';
}
function sourceHome(s){
 if(sourceReader?.sessionId===s.id){sourceReader.update(records(),store.user!==undefined);return;}
 sourceReader?.destroy();const materials=$('materials');
 sourceReader=EgeSourceReader.mount($('main'),{session:s,records:records(),ready:store.user!==undefined,open:openBlock,printPage:source=>printSourcePage(source,s)});
 if(materials)$('main').append(materials);
}
function printSourcePage(source,s){
 const win=window.open('','_blank');if(!win){$('pageMessage').textContent='Разреши всплывающее окно, чтобы открыть печатную версию.';return}win.opener=null;
 const caption=(source.bookTitle||'Пособие')+' · '+(source.contextOnly?'материал к упр. '+source.relatedLabels+' · с. ':source.isCrop?'фрагмент · упр. '+source.exerciseLabel+' · с. ':'страница ')+source.page,href=new URL(source.image,location.href).href;
 win.document.write(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>${esc(caption)}</title><style>@page{size:A4;margin:10mm}body{max-width:190mm;margin:16px auto;font:10pt/1.4 Arial,sans-serif;color:#302b2a}figure{margin:0}figcaption{margin:0 0 7px}img{display:block;width:100%;max-height:260mm;object-fit:contain}button{padding:12px 18px;margin-bottom:16px}@media print{button{display:none}body{margin:0}}</style>${week==='week2'?'<style>@page{margin:11mm 13mm}body{font:10pt/1.28 Arial,sans-serif}h1{font-size:16pt;margin:5px 0}h2{font-size:12pt;margin:3px 0 5px}.source,.original-task figcaption{font-size:8.5pt}section{margin:12px 0}p,ul{margin:5px 0}.original-task{margin:5px auto 8px 0}section:nth-last-child(1){margin-bottom:0}a{color:#4d2836}.original-task svg{max-height:188mm}.keyline{display:inline-block;margin-right:12px}.brief{font-size:10pt}section:has(.keyline){break-inside:avoid}section:has(.keyline .original-task){break-inside:auto}</style>':''}<button onclick="window.print()">Распечатать / сохранить PDF</button><figure class="original-task"><figcaption>${esc(caption)}</figcaption><img src="${esc(href)}" alt="${esc(caption)}"></figure></html>`);win.document.close();
}
function studioHome(s){
 const main=$('main'), materials=$('materials');
 const done=s.blocks.filter(b=>records()[b.id]?.done).length;
 main.innerHTML=`<section class="lesson-studio"><div class="studio-heading"><p class="eyebrow">${esc(s.day)} · ${s.duration} МИНУТ</p><h2>${esc(s.title)}</h2><p>${esc(s.intro)}</p><p class="studio-progress">Сохранено для разбора: ${done} из ${s.blocks.length}</p></div><div class="studio-map">${s.blocks.map((b,i)=>`<button type="button" class="studio-task" data-studio-task="${esc(b.id)}"><span class="studio-number">${String(i+1).padStart(2,'0')}</span><span><small>${esc(b.time||'')} · ${b.minutes} мин · ${esc(mechanicLabel(b))}</small><strong>${esc(b.title)}</strong><span class="studio-task-note">${esc(b.goal||b.instructions||'')}</span></span><span class="studio-state">${records()[b.id]?.done?'Сохранено':records()[b.id]?.values?.some(v=>String(v).trim())?'Продолжить':'Открыть'}</span></button>`).join('')}</div></section>`;
 if(materials)main.append(materials);
 for(const btn of main.querySelectorAll('[data-studio-task]')){btn.disabled=store.user===undefined;btn.onclick=()=>openBlock(btn.dataset.studioTask)}
}
function mechanicLabel(b){return {sort:'Распределить',assemble:'Собрать фразу',match:'Связать слова',repair:'Исправить',evidence:'Услышать и доказать',recall:'Вспомнить и ответить',roleplay:'Ролевая задача'}[b.interaction?.kind]||{speak:'Говорение',write:'Письмо',audio:'Аудирование'}[b.type]||'Практика'}
function revokeRecording(){
 stopClock();
 const r=recording;recording=null;if(!r)return;
 clearTimeout(r.timeout);if(r.recorder){r.recorder.onstop=null;r.recorder.ondataavailable=null;if(r.recorder.state!=='inactive')r.recorder.stop()}
 r.stream?.getTracks().forEach(t=>t.stop());if(r.url)URL.revokeObjectURL(r.url);
}
function mayLeave(){if(recording&&!recording.saved&&!confirm('Несохранённая голосовая запись останется только на этой странице. Перейти и удалить её?'))return false;revokeRecording();return true;}
function stopMedia(){dialog.querySelectorAll('audio').forEach(a=>a.pause());}
function openBlock(id){
 if(!mayLeave())return;const found=session().blocks.findIndex(b=>b.id===id);if(found<0)return;bi=found;sourceReader?.selectForBlock(id);sourceReader?.pause();stopMedia();render();if(!dialog.open)dialog.showModal();if(block().sourceView)requestAnimationFrame(()=>ExerciseSource.fit($('sourceOriginal')));url();
}
function fieldHtml(f,s){
 const value=(s.answers||{})[f.id]||'',multiline=block().type==='write',inputId='answer-'+block().id+'-'+f.id;
 return `<div class="answer-row" data-field="${esc(f.id)}"><label for="${esc(inputId)}">${esc(f.label)}</label>${multiline?`<textarea id="${esc(inputId)}" data-answer="${esc(f.id)}" spellcheck="false" ${readOnly()?'disabled':''}>${esc(value)}</textarea>`:`<input id="${esc(inputId)}" data-answer="${esc(f.id)}" type="${f.options?'hidden':'text'}" value="${esc(value)}" autocomplete="off" spellcheck="false" ${readOnly()?'disabled':''}>`}${f.options?`<div class="choice-buttons" role="group" aria-label="${esc(f.label)}">${f.options.map(v=>`<button type="button" data-choice="${esc(v)}" aria-pressed="${value===v}" ${readOnly()?'disabled':''}>${esc(v)}</button>`).join('')}</div>`:''}<div class="field-result" role="status"></div></div>`;
}
function teacherKeys(){
 const host=$('teacherKeys');host.hidden=!teacherMode||!privateData;if(host.hidden){host.replaceChildren();return}
 const b=block(),key=privateData.blocks?.[b.id];if(!key){host.innerHTML='<p class="teacher-key">Открытая работа: обсудите результат с ученицей.</p>';return}
 host.innerHTML='<section class="teacher-key"><h3>Только преподавателю · ключ и пояснения</h3>'+Object.entries(key.answers||{}).map(([id,answers])=>`<p><strong>${esc((b.fields||[]).find(f=>f.id===id)?.label||id)}</strong><br>${esc(answers[0]||'')}${answers.length>1?'<details><summary>Допустимые варианты</summary><p>'+answers.slice(1).map(esc).join('<br>')+'</p></details>':''}${key.explanations?.[id]?'<br>'+esc(key.explanations[id]):''}</p>`).join('')+(key.notes?'<p class="source-text">'+esc(Array.isArray(key.notes)?key.notes.join('\n\n'):key.notes)+'</p>':'')+(key.models||[]).map(x=>'<p><strong>Вариант:</strong> '+esc(x)+'</p>').join('')+'</section>';
 if(b.audio&&(key?.audioTranscript||(week==='week1'&&!b.interaction&&privateData.audioTranscript)))host.insertAdjacentHTML('beforeend','<details class="teacher-key"><summary>Аудиоскрипт · '+esc(b.audioLabel||'Gateway B1, Unit 1 track 02')+'</summary><p class="source-text">'+esc(key?.audioTranscript||privateData.audioTranscript)+'</p></details>');
 if(record().firstAttempt)host.insertAdjacentHTML('beforeend','<details><summary>Первая сохранённая попытка</summary><p class="source-text">'+esc((record().firstAttempt.values||[]).join('\n'))+'</p></details>');
}
let tickTimer;
function stopClock(){clearInterval(tickTimer);tickTimer=null;}
function runClock(seconds,title){
 stopClock();const end=Date.now()+seconds*1000;
 const paint=()=>{const out=$('timeLeft');if(!out)return stopClock();
 const left=Math.max(0,Math.ceil((end-Date.now())/1000));
 out.textContent=title+' · '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 if(!left){stopClock();out.textContent=title==='Подготовка'?'Время отвечать. Нажми «Записать голос».':'Время вышло.';}};
 paint();tickTimer=setInterval(paint,250);
}
function practiceTools(b,note){
 $('responses').scrollTop=0;$('sourcePanel').scrollTop=0;dialog.querySelector('.focus-columns').scrollTop=0;

 const holder=document.createElement('div');holder.className='task-tools';
 if(b.voiceTask){const brief=document.createElement('div');brief.className='voice-brief';brief.textContent=b.voiceTask;holder.append(brief);}
 if(b.supports)holder.insertAdjacentHTML('beforeend','<details><summary>Показать начало фразы</summary>'+b.supports.map(p=>'<p>'+esc(p)+'</p>').join('')+'</details>');
 if(b.practiceLink){holder.insertAdjacentHTML('beforeend','<a target="_blank" rel="noopener" href="'+esc(b.practiceLink.url)+'">'+esc(b.practiceLink.text)+' ↗</a>');}
 if(b.listenBack){
   const voice=records()[b.listenBack]?.recording;
   const label=document.createElement('p');
   label.textContent=voice?'Первая запись':'Можно прослушать скачанную запись на устройстве или вернуться к первой попытке.';
   holder.append(label);
   if(voice){const player=document.createElement('audio');player.controls=true;holder.append(player);
    const view=renderEpoch,e=epoch;SM.recordingUrl(voice.url).then(u=>{if(view===renderEpoch&&epoch===e&&player.isConnected)player.src=u;}).catch(()=>{label.textContent='Открой первую запись в предыдущем задании.'});}
   const back=document.createElement('button');back.type='button';back.textContent='Открыть первую попытку';back.onclick=()=>openBlock(b.listenBack);holder.append(back);
 }
 note.append(holder);
 if(b.type==='speak'&&b.answerSeconds&&!readOnly()){
   const box=document.createElement('div');box.className='voice-clock';
   box.innerHTML=(b.prepSeconds?'<button type="button" id="prepStart">Подготовка · 2:30</button>':'')+'<span id="timeLeft" role="timer">Ответ · '+Math.floor(b.answerSeconds/60)+':'+String(b.answerSeconds%60).padStart(2,'0')+'</span>';
   $('recordingPanel').querySelector('.recording').prepend(box);
   if($('prepStart'))$('prepStart').onclick=()=>runClock(b.prepSeconds,'Подготовка');
 }
}
function render(){
 stopClock();renderEpoch++;workbench?.destroy();workbench=null;CourseFocus.reset(dialog);dialog.classList.remove('intensive-dialog','source-dialog','focus-dialog');dialog.querySelector('.intensive-instruction')?.remove();dialog.querySelector('.source-answer-instruction')?.remove();const b=block(),s=state();$('exerciseTitle').textContent=b.title;$('check').disabled=false;dialog.dataset.reviewing=String(readOnly());
 $('sourcePanel').innerHTML=`${session().intensive?'<details class="source-details"><summary>Источник и страницы пособия</summary>':''}<p class="source-ref">${esc(b.source||'Дополнение преподавателя')}</p>${(b.sourceLinks||[]).map(l=>'<p><a target="_blank" rel="noopener" href="'+esc(l.url)+'">'+esc(l.label)+' · открыть / распечатать ↗</a></p>').join('')}${session().intensive?'</details>':''}<p class="timing">${esc(b.time||'')} · ${esc(b.minutes||'')} минут</p>${b.text?'<div class="source-text">'+esc(b.text)+'</div>':''}${b.glossary?.length?'<dl class="glossary">'+b.glossary.map(g=>'<dt>'+esc(g.en)+'</dt><dd> — '+esc(g.ru)+'</dd>').join('')+'</dl>':''}`;
 $('exerciseAudio').innerHTML=b.audio?`<audio controls preload="metadata" src="${esc(b.audio)}"></audio><p class="source-ref">${esc(b.audioLabel||'Gateway B1 · Unit 1, track 02')} · оригинальная запись</p>`:'';
 $('fields').innerHTML=(b.fields||[]).map(f=>fieldHtml(f,s)).join('')+(b.type==='write'&&b.fields?.length?'<p id="wordCount" class="word-count"></p>':'');
 $('freeResponse').innerHTML=(!b.interaction&&b.prompts?.length?'<ol class="question-list">'+b.prompts.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ol>':'')+((!b.interaction&&b.type==='speak'||b.type==='write'&&!b.fields?.length)?`<label for="freeText">${b.type==='write'?'Твой текст':'Ключевые слова и заметки после ответа'}</label><textarea class="response" id="freeText" ${readOnly()?'disabled':''}>${esc(s.text||'')}</textarea>${b.type==='write'?'<p id="wordCount" class="word-count"></p>':''}`:'');
 $('checklist').innerHTML=(b.checklist||[]).length?'<div class="checklist">'+b.checklist.map((text,i)=>`<label><input type="checkbox" data-self="${i}" ${(s.self||[]).includes(i)?'checked':''} ${readOnly()?'disabled':''}>${esc(text)}</label>`).join('')+'</div>':'';
 $('recordingPanel').innerHTML=b.type==='speak'?`<section class="recording"><h4>Мой устный ответ</h4><div class="record-actions"><button type="button" id="recordStart" ${readOnly()?'hidden':''}>● Записать голос</button><button type="button" id="recordStop" hidden>■ Остановить</button><button type="button" id="recordUpload" hidden>Сохранить запись в аккаунт</button><button type="button" id="recordDownload" hidden>Скачать запись</button></div><p id="recordStatus" class="record-status">До ${b.answerSeconds||90} секунд. Запись начинается только после нажатия кнопки.</p><audio id="voicePlayer" controls hidden></audio></section>`:'';
 $('feedback').textContent=readOnly()?'Просмотр работы ученицы. Её ответы здесь не изменяются.':record().done?'Попытка сохранена. Можно повторить или обсудить её с Асей.':'';
 $('finish').hidden=readOnly();$('finish').textContent=['info','audio'].includes(b.type)&&!b.fields?.length?'Отметить выполненным':'Сохранить для разбора';
 $('check').hidden=['write','speak'].includes(b.type)||!b.fields?.length||b.diagnostic&&!teacherMode;$('check').textContent=session().intensive||b.sourceView?'Проверить ответы':'Проверить пункт';
 for(const el of dialog.querySelectorAll('[data-answer]'))el.oninput=()=>{const answers={...(state().answers||{}),[el.dataset.answer]:el.value};edit({...state(),answers});words();};
 for(const row of dialog.querySelectorAll('.answer-row'))for(const button of row.querySelectorAll('[data-choice]'))button.onclick=()=>{const input=row.querySelector('[data-answer]');input.value=button.dataset.choice;input.dispatchEvent(new Event('input',{bubbles:true}));row.querySelectorAll('[data-choice]').forEach(v=>v.setAttribute('aria-pressed',String(v===button)));};
 if($('freeText'))$('freeText').oninput=()=>{edit({...state(),text:$('freeText').value});words()};
 for(const el of dialog.querySelectorAll('[data-self]'))el.onchange=()=>edit({...state(),self:[...dialog.querySelectorAll('[data-self]:checked')].map(x=>Number(x.dataset.self))});
 $('answerForm').onsubmit=e=>{e.preventDefault();grade()};$('finish').onclick=finish;$('printBlock').onclick=()=>printBlocks([b],session().title,session().intro);
 if($('recordStart')){$('recordStart').onclick=startRecording;$('recordStop').onclick=()=>recording?.recorder.stop();$('recordUpload').onclick=uploadRecording;$('recordDownload').onclick=()=>{if(recording?.blob){download(recording.blob,block().id+'.'+(recording.blob.type.includes('mp4')?'m4a':'webm'));recording.saved=true;$('recordStatus').textContent='Файл скачан на устройство. Для доступа Аси сохрани запись в аккаунт.'}};loadVoice();}
 teacherKeys();words();
 if(b.sourceView?.sources?.length){
  dialog.classList.add('source-dialog');
  const original=document.createElement('div');original.id='sourceOriginal';original.dataset.sourceFit='width';
  const reference=document.createElement('p');reference.className='source-ref source-exact-reference';reference.textContent=b.source||'';$('sourcePanel').replaceChildren(reference,original);
  const labelCrops=()=>{const doc=original.querySelector('.focus-document');if(!doc)return;[...doc.querySelectorAll('.focus-sheet')].forEach((figure,index)=>{const source=doc._focus?.renderedSources?.[index];if(source?.isCrop)figure.querySelector('figcaption').textContent=(source.context?'Материал к упр. '+b.sourceView.label:'Фрагмент · упр. '+(source.exerciseLabel||b.sourceView.label))+' · с. '+source.page});};
  original.addEventListener('exercise-source-render',labelCrops,true);
  ExerciseSource.columns(dialog,dialog.querySelector('.focus-columns'),$('sourcePanel'),$('responses'));
  ExerciseSource.mount(original,b.id,b.sourceView);ExerciseSource.controls(original);
  if(b.sourceView.sources.every(source=>source.isCrop||JSON.stringify(source.box||[0,0,1,1])==='[0,0,1,1]'))original.querySelector('.focus-source-controls button:last-child').hidden=true;
  const note=document.createElement('div');note.className='source-answer-instruction';note.textContent=b.responseInstruction||(b.type==='speak'?'Выполни устное задание на странице. Запись можно сохранить для Аси.':'Выполни упражнение по странице пособия. Номера ответов совпадают с учебником.');$('answerForm').prepend(note);
  if(week==='week2')practiceTools(b,note);
  ExercisePlay.attach({dialog,source:original,responses:$('responses'),id:b.id,text:'',fields:[],native:true});
  return;
 }
 if(session().intensive){
  dialog.classList.add('intensive-dialog');
  const instruction=document.createElement('p');instruction.className='intensive-instruction';instruction.textContent=b.instructions||'';$('exerciseTitle').parentElement.after(instruction);
  if(b.interaction)workbench=LanguageWorkbench.mount($('fields'),{block:b,state:s,readOnly:readOnly(),onChange:next=>edit({...state(),...next})});
  return;
 }
 CourseFocus.mount({dialog,id:b.id,course:'Английский к ЕГЭ · неделя 1',location:b.source||session().title,title:b.title,instruction:b.instructions||'',source:$('sourcePanel'),responses:$('responses'),completePrompt:true,singleChoice:true,
 tasks:session().blocks.map((x,i)=>({id:x.id,label:i+1,title:x.title})),navigate:id=>openBlock(id),onClose:()=>{stopMedia();revokeRecording();url();home()}});
 const close=dialog.querySelector(".cf-head>button");if(close)close.onclick=()=>{if(mayLeave())dialog.close()};
}
function words(){if($('wordCount'))$('wordCount').textContent=count($('freeText')?.value||(block().fields||[]).map(f=>(state().answers||{})[f.id]||'').join(' '))+' слов'+(block().minWords?' · ориентир '+block().minWords+'–'+block().maxWords:'');}
async function grade(){
 const b=block(),owner=store.user?.id,currentEpoch=epoch,currentRender=renderEpoch,currentId=b.id,selected=selectedStudent?.student_id||'',snapshot=JSON.stringify(state().answers||{});
 const position=session().intensive||b.sourceView?null:CourseFocus.current(dialog),fields=b.fields||[],target=position&&!position.all?[fields[position.index]]:fields;
 const answers=Object.fromEntries(target.filter(Boolean).map(f=>[f.id,(state().answers||{})[f.id]||'']));
 if(!Object.values(answers).some(v=>String(v).trim())){$('feedback').textContent='Сначала впиши или выбери ответ.';return}
 $('check').disabled=true;$('feedback').textContent='Проверяем…';
 try{
  const result=await SM.gradePrivateCourse(RESOURCE,b.id,answers,owner);
  if(epoch!==currentEpoch||renderEpoch!==currentRender||block().id!==currentId||selected!==(selectedStudent?.student_id||'')||snapshot!==JSON.stringify(state().answers||{}))return;
  if(!result.ok)throw Error(result.error||'Не удалось проверить. Ответы можно сохранить для Аси.');
  const statuses=Object.fromEntries(Object.entries(result.results||{}).filter(([id])=>Object.hasOwn(answers,id)));
  for(const [id,status]of Object.entries(statuses)){const row=[...dialog.querySelectorAll('[data-field]')].find(r=>r.dataset.field===id),out=row?.querySelector('.field-result');if(out){out.className='field-result '+status;out.textContent={correct:'Верно.',incorrect:fields.find(f=>f.id===id)?.hint||'Попробуй ещё раз или обсуди с Асей.',blank:'Ответ пока пустой.',review:'Нужна проверка преподавателя.'}[status]||'Сохранено для обсуждения.'}}
  if(!readOnly())put(state(),{grades:{...(record().grades||{}),...statuses}});
  $('feedback').textContent=Object.values(statuses).every(v=>v==='correct')?'Все ответы верны. Теперь объясни один из них своими словами.':'Проверь отмеченные пункты. Ответы можно менять и проверять снова.';
 }catch(e){if(epoch===currentEpoch&&renderEpoch===currentRender&&block().id===currentId)$('feedback').textContent=e.message}finally{if(epoch===currentEpoch&&renderEpoch===currentRender&&block().id===currentId&&$('check'))$('check').disabled=false}
}
async function finish(){
 const s=state(),b=block(),vals=valueList(s),e=epoch;
 if(week==='week2'&&recording&&!recording.saved){$('feedback').textContent='Сначала останови запись и сохрани её в аккаунт или скачай на устройство.';return;}
 if((b.fields?.length||b.type==='write')&&!vals.some(v=>String(v).trim())&&!record().recording){$('feedback').textContent='Сначала запиши хотя бы один ответ. Неизвестные пункты можно оставить пустыми.';return}
 const grades=record().grades||{};put(s,{done:true,firstAttempt:record().firstAttempt||{values:vals,at:Date.now()},results:(b.fields||[]).map(f=>grades[f.id]||'review')});
 $('feedback').textContent=store.user?'Попытка сохранена на устройстве, синхронизируем с аккаунтом…':'Попытка сохранена в этом браузере. Для доступа Аси войди в аккаунт.';
 const id=b.id;await store.flush();if(e!==epoch)return;if(block().id===id&&store.user&&$('feedback'))$('feedback').textContent=store.message;home();
}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
async function loadVoice(){
 const voice=record().recording;if(!voice)return;const id=block().id,e=epoch,view=renderEpoch,selected=selectedStudent?.student_id||'';
 try{const u=await SM.recordingUrl(voice.url);if(e!==epoch||view!==renderEpoch||selected!==(selectedStudent?.student_id||'')||record().recording?.url!==voice.url||id!==block().id||!$('voicePlayer'))return;$('voicePlayer').src=u;$('voicePlayer').hidden=false;$('recordStatus').textContent='Сохранённая запись · '+Math.round(voice.seconds||0)+' сек.'}catch{if(e===epoch&&view===renderEpoch&&$('recordStatus'))$('recordStatus').textContent='Не удалось открыть сохранённую запись. Попробуй обновить страницу.'}
}
async function startRecording(){
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){$('recordStatus').textContent='Браузер не поддерживает запись. Используй диктофон на устройстве и обсуди ответ с Асей.';return}
 if(!mayLeave())return;stopMedia();const id=block().id,e=epoch,view=renderEpoch;const start=$('recordStart');start.disabled=true;
 try{
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});if(e!==epoch||view!==renderEpoch||id!==block().id||!dialog.open||readOnly()){stream.getTracks().forEach(t=>t.stop());return}
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/webm'].find(t=>MediaRecorder.isTypeSupported(t));
  const recorder=new MediaRecorder(stream,mime?{mimeType:mime}:{}),r={recorder,stream,parts:[],blockId:id,userId:store.user?.id,started:Date.now(),saved:false};recording=r;
  recorder.ondataavailable=ev=>{if(ev.data.size)r.parts.push(ev.data)};
  recorder.onstop=()=>{clearTimeout(r.timeout);stream.getTracks().forEach(t=>t.stop());if(recording!==r)return;stopClock();if($('prepStart'))$('prepStart').disabled=false;r.seconds=(Date.now()-r.started)/1000;r.blob=new Blob(r.parts,{type:recorder.mimeType||mime||'audio/webm'});r.url=URL.createObjectURL(r.blob);$('voicePlayer').src=r.url;$('voicePlayer').hidden=false;$('recordStop').hidden=true;$('recordStart').disabled=false;$('recordDownload').hidden=false;$('recordUpload').hidden=!store.user;$('recordStatus').textContent='Записано '+Math.round(r.seconds)+' сек. Послушай и сохрани в аккаунт'+(!store.user?' после входа или скачай файл.':'.');};
  recorder.start();
  if($('prepStart'))$('prepStart').disabled=true;
  if($('timeLeft'))runClock(block().answerSeconds||90,'Осталось');
  $('recordUpload').hidden=true;$('recordDownload').hidden=true;$('voicePlayer').hidden=true;
  r.timeout=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},(block().answerSeconds||90)*1000);$('recordStop').hidden=false;$('recordStatus').textContent='Идёт запись. Нажми «Остановить», когда закончишь.';
 }catch(error){if(e!==epoch||id!==block().id||!$('recordStatus'))return;$('recordStatus').textContent=error.name==='NotAllowedError'?'Доступ к микрофону не разрешён. Его можно включить в настройках браузера.':'Не удалось включить микрофон.';start.disabled=false}
}
async function uploadRecording(){
 const r=recording;if(!r?.blob||!r.userId)return;const e=epoch;$('recordUpload').disabled=true;$('recordStatus').textContent='Сохраняем запись…';
 try{
  const teacher=await SM.myTeacher();const tid=teacher?.teacher_id;if(!tid)throw Error('Сначала привяжи аккаунт к Асе. Пока можно скачать запись.');if(epoch!==e||r!==recording||readOnly())return;
  const response=await SM.recordingUpload(r.blob,tid,r.userId,r.userId,crypto.randomUUID(),{recording:'audio',course:COURSE,exercise:r.blockId,duration:r.seconds});if(!response.ok)throw Error(response.error);
  if(e!==epoch||recording!==r||block().id!==r.blockId)return;
  put(state(),{recording:{url:response.url,seconds:r.seconds,mime:r.blob.type},done:record().done||false});r.saved=true;await store.flush();if(e!==epoch||recording!==r||!$('recordStatus'))return;$('recordStatus').textContent=store.message;$('recordUpload').hidden=true;
 }catch(err){if(recording===r)$('recordStatus').textContent=err.message}finally{if(recording===r)$('recordUpload').disabled=false}
}
function printInteraction(b){
 const i=b.interaction||{};
 return (i.categories?'<p>Распредели: '+i.categories.map(x=>esc(x.label)).join(' / ')+'</p>':'')+(i.choices?'<p>Слова: '+i.choices.map(esc).join(' / ')+'</p>':'')+(i.questions?'<ol>'+i.questions.map(q=>'<li>'+esc(typeof q==='string'?q:q.prompt||q.text||'')+'</li>').join('')+'</ol>':'');
}
function printField(f){return '<div class="item"><strong>'+esc(f.label)+'</strong>'+(f.tokens?'<p>Собери: '+f.tokens.map(esc).join(' / ')+'</p>':'')+(f.original?'<p>Исправь: '+esc(f.original.join(' '))+'</p><p>Замены: '+(f.replacements||[]).map(esc).join(' / ')+'</p>':'')+(f.options?'<p>'+f.options.map(esc).join(' / ')+'</p>':'')+'<div class="line"></div></div>';}
function printOriginal(b,seenSources=new Set()){
 return (b.sourceView?.sources||[]).map(source=>{
  if((source.context||b.printInstruction)&&seenSources.has(source.image))return '';
  seenSources.add(source.image);
  const [pw,ph]=source.size||[595,842],[x,y,w,h]=source.box||[0,0,1,1],href=new URL(source.image,location.href).href;
  const printWidth=week==='week2'?(source.bookId==='gatewayplus'?104:source.bookId==='fipi'?126:source.context&&ph>pw?132:171):null;
  return '<figure class="original-task"'+(printWidth?' style="width:'+printWidth+'mm;max-width:100%"':'')+'><figcaption>'+esc((source.bookTitle||'Пособие')+(source.isCrop?' · фрагмент':'')+' · с. '+source.page+' · '+(b.sourceView.label||''))+'</figcaption><svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x*pw,y*ph,w*pw,h*ph].join(' ')+'" style="aspect-ratio:'+w*pw+'/'+h*ph+'"><image href="'+esc(href)+'" width="'+pw+'" height="'+ph+'"/></svg></figure>';
 }).join('');
}
function printBlocks(blocks,title,intro){
 // Print only the public prompts. Never include typed values or private material.
 const owner=data.sessions.find(s=>s.blocks.some(b=>b.id===blocks[0]?.id));const printLink=new URL('https://english-with-asya.com/ege-kordik/'+week+'.html');if(owner)printLink.searchParams.set('session',owner.id);
 const win=window.open('','_blank');if(!win){$('pageMessage').textContent='Разреши всплывающее окно, чтобы открыть печатную версию.';return}
 win.opener=null;
 const seenSources=new Set();
 const body=blocks.map(b=>`<section><p class="source">${esc((b.source||'Практика с Асей').replace(/^Авторское задание.*$/,'Практика с Асей'))} · ${esc(b.time||'')} · ${esc(b.minutes||'')} мин</p><h2>${esc(b.title)}</h2>${printOriginal(b,seenSources)}${(b.printInstruction||b.paperNote)?'<p>'+esc(b.responseInstruction||b.instructions)+'</p>':''}${b.voiceTask&&!seenSources.has(b.voiceTask)?(seenSources.add(b.voiceTask),'<div class="text brief">'+esc(b.voiceTask)+'</div>'):''}${b.printInstruction&&b.type==='write'?(b.fields||[]).map(f=>'<p class="keyline">'+esc(f.label)+' ____________________</p>').join(''):''}${!b.sourceView?'<p>'+esc(b.instructions)+'</p>':''}${b.text&&!b.sourceView?'<div class="text">'+esc(b.text)+'</div>':''}${b.audio&&week==='week2'?'<p><a href="'+esc(printLink.href)+'">'+esc(b.audioLabel||'Аудио')+' · слушать на платформе</a></p>':b.audio?'<p>Аудио: '+esc(b.audioLabel||'Gateway B1, Unit 1 track 02')+'. Открой запись на платформе: <a href="'+esc(printLink.href)+'">'+esc(printLink.href)+'</a></p>':''}${b.glossary?.length?'<p>'+b.glossary.map(g=>esc(g.en)+' — '+esc(g.ru)).join('; ')+'</p>':''}${b.prompts?.length&&!b.sourceView?'<ol>'+b.prompts.map(p=>'<li>'+esc(p)+'</li>').join('')+'</ol>':''}${b.sourceLinks?.length?'<p class="source">Страницы пособий: '+b.sourceLinks.map(l=>'<a href="'+esc(new URL(l.url,printLink).href)+'">'+esc(l.label)+'</a>').join(' · ')+'</p>':''}${!b.sourceView?printInteraction(b):''}${!b.sourceView?(b.fields||[]).map(printField).join(''):''}${!b.sourceView?(b.type==='write'?'<div class="writing-space">'+'<div class="line"></div>'.repeat(4)+'</div>':b.type==='speak'&&!b.fields?.length?'<div class="writing-space">'+'<div class="line"></div>'.repeat(3)+'</div>':''):''}${b.checklist?.length?'<ul>'+b.checklist.map(x=>'<li>□ '+esc(x)+'</li>').join('')+'</ul>':''}</section>`).join('');
 win.document.write(`<!doctype html><html lang="ru"><meta charset="utf-8"><title>${esc(title)} · Листы ученицы</title><style>@page{size:A4;margin:16mm}body{max-width:180mm;margin:20px auto;font:10pt/1.4 Arial,sans-serif;color:#262126}h1,h2{color:#772e43}h1{font-size:19pt}h2{font-size:13pt;break-after:avoid}section{margin:14px 0 20px}section:last-of-type{margin-bottom:0}.source{font-size:10pt;color:#63575b;break-after:avoid}.text{white-space:pre-wrap}.brief{break-inside:avoid;border-left:2px solid #772e43;padding-left:10px} .keyline{margin:5px 0}.item{break-inside:avoid;margin:12px 0}.writing-space{break-inside:avoid}.line{height:26px;border-bottom:1px solid #aaa;margin:8px 0}button{padding:12px 18px}.original-task{margin:8px 0 12px;break-inside:avoid}.original-task figcaption{font-size:9pt;color:#63575b;margin-bottom:6px}.original-task svg{display:block;width:100%;max-height:220mm;height:auto}footer{font-size:10pt;color:#63575b}@media print{button,footer{display:none}body{margin:0}section{break-before:auto}h2{break-after:avoid}}</style>${week==='week2'?'<style>@page{margin:11mm 13mm}body{font:10pt/1.28 Arial,sans-serif}h1{font-size:16pt;margin:5px 0}h2{font-size:12pt;margin:3px 0 5px}.source,.original-task figcaption{font-size:8.5pt}section{margin:12px 0}p,ul{margin:5px 0}.original-task{margin:5px auto 8px 0}section:nth-last-child(1){margin-bottom:0}a{color:#4d2836}.original-task svg{max-height:188mm}.keyline{display:inline-block;margin-right:12px}.brief{font-size:10pt}section:has(.keyline){break-inside:avoid}section:has(.keyline .original-task){break-inside:auto}</style>':''}<button onclick="window.print()">Распечатать / сохранить PDF</button><p class="source">${owner?.kind==='homework'?'ДОМАШКА · Самостоятельная работа':'ДЛЯ УРОКА · Работа с Асей'}</p><h1>${esc(title)}</h1><p>English with Asya · ${week==='week2'?'Уроки 3Б–5':'Первая неделя'} · Листы ученицы</p>${intro?'<p class="text">'+esc(intro)+'</p>':''}${body}<footer>Чистая версия задания. Ответы и преподавательские пояснения в печать не включены.</footer></html>`);win.document.close();
}
async function loadStudents(){
 if(!privateData)return;const e=epoch;$('refreshStudents').disabled=true;
 try{const loaded=await SM.myStudents();if(e!==epoch||!teacherMode)return;students=loaded;$('studentSelect').innerHTML='<option value="">Моя пробная работа</option>'+students.map(s=>'<option value="'+esc(s.student_id)+'">'+esc(s.name||'Ученица')+'</option>').join('');if(selectedStudent){selectedStudent=students.find(s=>s.student_id===selectedStudent.student_id)||null;$('studentSelect').value=selectedStudent?.student_id||''} $('studentStatus').textContent='Выбери ученицу, чтобы открыть её сохранённые ответы и голосовые записи.';home();if(dialog.open)render();}catch{if(e===epoch&&$('studentStatus'))$('studentStatus').textContent='Не удалось загрузить работы. Попробуй ещё раз.'}finally{if(e===epoch&&$('refreshStudents'))$('refreshStudents').disabled=false}
}
async function teacherAccess(){
 const e=epoch;try{const profile=await SM.myProfile();if(!['teacher','admin'].includes(profile?.role))return;const result=await SM.teacherCourseMaterial(RESOURCE);if(e!==epoch)return;if(result.ok&&result.data){privateData=result.data;$('teacherToggle').hidden=false}}catch{}
}
function changeAccount(){epoch++;privateData=null;teacherMode=false;selectedStudent=null;students=[];revokeRecording();$('teacherKeys').replaceChildren();$('teacherGuide').replaceChildren();$('teacherPanel').hidden=true;$('teacherDownload').hidden=true;$('teacherToggle').hidden=true;if(dialog.open)dialog.close();CourseWorkUI.accountChanged();}
try{
 const response=await fetch('assets/'+week+'-source.json?v=345a');if(!response.ok)throw Error('Не удалось загрузить задания. Обнови страницу.');data=await response.json();RESOURCE=data.resource||RESOURCE;
 for(const kind of ['lesson','homework'])lastSessionByKind[kind]=data.sessions.find(s=>s.kind===kind&&!s.hidden&&s.sourceDriven)?.id||data.sessions.find(s=>s.kind===kind&&!s.hidden)?.id;
 const query=new URLSearchParams(location.search);si=Math.max(0,data.sessions.findIndex(s=>s.id===(query.get('session')||(query.get('section')==='homework'?lastSessionByKind.homework:data.defaultSession||lastSessionByKind.lesson))));
 store=new CourseWorkStore({course:COURSE,onStatus:s=>$('saveStatus').textContent=s,onChange:()=>{if(store&&data)home()},onAccountChange:changeAccount});CourseWorkUI.bind(store);await store.start();buildSessionLibrary();$('loading')?.remove();
 $('bookIndex').innerHTML=(data.books||[]).map(b=>'<p><strong>'+esc(b.title)+'</strong>'+(b.edition?'<br><span class="source-edition">'+esc(b.edition)+'</span>':'')+'<br>'+esc(typeof b.pages==='object'?JSON.stringify(b.pages):b.pages)+'</p>').join('');home();
 $('teacherToggle').onclick=async()=>{if(!privateData||!mayLeave())return;const e=epoch;teacherMode=!teacherMode;$('teacherToggle').setAttribute('aria-pressed',String(teacherMode));$('teacherToggle').textContent=teacherMode?'Вид ученицы':'Режим преподавателя';$('teacherPanel').hidden=!teacherMode;$('teacherDownload').hidden=!teacherMode;$('teacherGuide').textContent=teacherMode?privateData.guideMarkdown||'':'';if(!teacherMode){selectedStudent=null;home()}else await loadStudents();if(e===epoch&&dialog.open)render()};
 $('teacherDownload').onclick=()=>{if(!teacherMode||!privateData)return;const file=privateData.downloads?.['teacher-'+week+'.pdf'];if(!file){$('pageMessage').textContent='Конспект доступен в панели преподавателя.';return}const bytes=Uint8Array.from(atob(file.base64),c=>c.charCodeAt(0));download(new Blob([bytes],{type:file.mime}),'teacher-'+week+'.pdf')};
 $('studentSelect').onchange=()=>{if(!mayLeave())return;selectedStudent=students.find(s=>s.student_id===$('studentSelect').value)||null;home();if(dialog.open)render()};$('refreshStudents').onclick=loadStudents;
 $('close').onclick=()=>{if(mayLeave())dialog.close()};dialog.addEventListener('cancel',e=>{if(!mayLeave())e.preventDefault()});dialog.addEventListener('close',()=>{stopMedia();revokeRecording();workbench?.destroy();workbench=null;url();home();if(session().sourceDriven&&!document.body.classList.contains('ege-source-presenting'))requestAnimationFrame(()=>$('main').scrollIntoView({block:'start'}))});
 $('saveAll').onclick=()=>store.flush();$('exportAnswers').onclick=()=>{const ids=new Set(data.sessions.flatMap(s=>s.blocks.map(b=>b.id)));download(new Blob([JSON.stringify(Object.fromEntries(Object.entries(records()).filter(([id])=>ids.has(id))),null,2)],{type:'application/json'}),'ege-'+week+'-answers.json')};
 $('printSession').onclick=()=>printBlocks(session().blocks,session().title,session().intro);$('copySessionLink').onclick=async()=>{const link=new URL(location);link.searchParams.set('session',session().id);link.searchParams.delete('task');try{await navigator.clipboard.writeText(link.href);$('pageMessage').textContent='Ссылка скопирована.'}catch{$('pageMessage').textContent=link.href}};
 await teacherAccess();
 const task=query.get('task');if(session().blocks.some(b=>b.id===task))openBlock(task);else if(session().sourceDriven&&!(week==='week2'&&!query.has('session')))requestAnimationFrame(()=>$('main').scrollIntoView({block:'start'}));
 window.addEventListener('beforeunload',e=>{if(recording&&!recording.saved){e.preventDefault();e.returnValue=''}});window.addEventListener('pagehide',()=>{revokeRecording();privateData=null});
 document.addEventListener('play',event=>{if(event.target.tagName==='AUDIO')document.querySelectorAll('audio').forEach(player=>{if(player!==event.target)player.pause()})},true);
}catch(e){$('loading')&&($('loading').textContent=e.message);$('pageMessage').textContent=e.message}
})();
