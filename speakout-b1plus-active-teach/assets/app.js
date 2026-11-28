'use strict';
const D=window.COURSE,I=window.SpeakoutInteractive,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const url=s=>window.SPEAKOUT_FILES?.get(s)||s.split('/').map(encodeURIComponent).join('/');
for(const [book,data] of Object.entries(D.books))for(const p of data.pages)for(const e of p.exercises){if(!e.text)e.text=window.SPEAKOUT_EXERCISE_TEXT?.[`${book}:${p.page}:${e.label}`]||'';}
window.B1PlusOpener.apply(D,window.EXERCISE_SOURCES);
const storageKey=window.B1Store.storageKey;let stored=window.B1Store.state;
let S={book:'sb',page:8,ex:'1A',unit:'1',teacher:false,tool:'pointer',view:'page',...stored.position};
const answers=stored.answers||{},drawing=stored.drawing||{};let dirtyTimer,toastTimer,selectedEx,stroke,strokePage,strokePointer,loopCount=0,panStart=null;
function toast(t){$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',4200)}
function persist(){window.B1Store.save({position:{book:S.book,page:S.page,ex:S.ex,unit:S.unit},answers,drawing});window.dispatchEvent(new Event('b1-save'))}
function pages(){return D.books[S.book].pages}function page(){return pages().find(p=>p.page===S.page)||pages()[0]}
function recordId(e){return `${S.book}:${S.page}:${e?.label||S.ex}`}
function answerState(e=selectedEx){const id=recordId(e);return answers[id]||(answers[id]={values:{},checks:{},note:'',done:false})}
function getKey(e){return I.cleanKey(D.keys[e.keyId||`${S.book}|${page().lesson}|${e.label}`])}
function unitOptions(){const labels=[['leadin','Lead-in · Вводный урок'],['contents','Оглавление'],...D.units.map((n,i)=>[String(i+1),`${i+1}. ${n}`]),['grammar','Grammar Bank'],['vocabulary','Vocabulary Bank'],['communication','Communication Bank'],['mediation','Mediation Bank'],['reference','Неправильные глаголы'],['banks','Повторение'],['scripts','Тексты и ключи']].filter(([u])=>pages().some(p=>belongs(p,u)));$('#unit').innerHTML=labels.map(([u,n])=>`<option value="${u}">${esc(n)}</option>`).join('');$('#unit').value=S.unit;$('#units').innerHTML=labels.map(([u,n])=>`<button data-unit="${u}" class="${u===S.unit?'selected':''}" aria-pressed="${u===S.unit}">${esc(n)}</button>`).join('');$$('[data-unit]').forEach(b=>b.onclick=()=>{const p=pages().find(p=>belongs(p,b.dataset.unit));if(p)go(p.page)})}
function belongs(p,u){return p.group===u||p.group==='mediation'&&p.lesson.startsWith(u+'C ')}
function titleFor(lesson){if(lesson==='Contents')return 'Оглавление';const m=/^([1-8])([A-D])$/.exec(lesson);if(m)return D.titles[Number(m[1])-1]['ABCD'.indexOf(m[2])];if(/Intro$/.test(lesson))return 'Unit opener · Vlog';if(/^\dR$/.test(lesson))return 'Review';return lesson}
function sidebar(){unitOptions();const ls=[...new Set(pages().filter(p=>belongs(p,S.unit)).map(p=>p.lesson))];$('#lessons').innerHTML=ls.map(l=>`<button class="lessonbutton ${page().lesson===l?'selected':''}" data-lesson="${esc(l)}"><b>${esc(/^\d[A-D]$/.test(l)?l:/Intro$/.test(l)?'▶':/^\dR/.test(l)?'R':'•')}</b><span>${esc(titleFor(l))}</span></button>`).join('');$$('[data-lesson]').forEach(b=>b.onclick=()=>go(pages().find(p=>p.lesson===b.dataset.lesson).page));$$('[data-book]').forEach(b=>{b.classList.toggle('selected',b.dataset.book===S.book);b.setAttribute('aria-pressed',b.dataset.book===S.book)})}
function go(p,ex){finishStroke();stopMedia();S.page=Number(p);const pg=page();S.page=pg.page;S.ex=ex||pg.exercises[0]?.label||'';S.unit=pg.group;S.tool='pointer';render();persist()}
function stopMedia(){document.querySelectorAll('audio,video').forEach(x=>{if(x.id!=='openerVideo')x.pause()})}
function render(){sidebar();$("#wordTrainer").href="index.html?book=sb&page=132";const p=page();$('#breadcrumb').textContent=`${S.book==='sb'?'Student’s Book':'Workbook'} · ${p.lesson} · стр. ${p.page}`;$('#lessonTitle').textContent=titleFor(p.lesson);$('#pageSelect').innerHTML=pages().map(x=>`<option value="${x.page}">${x.page}</option>`).join('');$('#pageSelect').value=S.page;$('#prev').disabled=pages().indexOf(p)===0;$('#next').disabled=pages().indexOf(p)===pages().length-1;$('#pageImage').src=url(p.image);$('#pageImage').alt=`${S.book==='sb'?'Student’s Book':'Workbook'}, страница ${S.page}`;$('#hotspots').innerHTML=p.exercises.map((e,i)=>e.x===null?'':`<button class="hotspot" style="left:${e.x}%;top:${e.y}%" data-ex-index="${i}" aria-label="Открыть упражнение ${esc(e.displayLabel||e.label)}">${esc(e.shortLabel||e.label)}</button>`).join('');$('#exerciseNav').innerHTML=p.exercises.map((e,i)=>`<button data-ex-index="${i}">${esc(e.displayLabel||e.label)}${answers[recordId(e)]?.done?' ✓':''}</button>`).join('');window.ExerciseSource.regions($('#hotspots'),p.exercises.filter(e=>e.x!==null).map(e=>e.box.map(v=>v/100)));$$('[data-ex-index]').forEach(b=>b.onclick=()=>openExercise(Number(b.dataset.exIndex)));let ix=p.exercises.findIndex(e=>e.label===S.ex);selectExercise(Math.max(0,ix));setTool('pointer');$('#mediaCount').textContent=mediaFor('lesson').length;renderMedia();showView(S.view);updateProgress();drawBoard();focusHome()}
function cropHTML(e){const [x,y,w,h]=e.box;return `<div class="crop" style="aspect-ratio:${w*595}/${h*842}"><img src="${url(page().image)}" alt="Оригинал упражнения ${esc(e.label)}" style="width:${10000/w}%;left:${-x/w*100}%;top:${-y/h*100}%"><button class="cropZoom">Вся страница</button></div>`}
let exerciseTrigger=null,dragTile=null,exerciseZoom=1;
function openExercise(index){
 exerciseTrigger=document.activeElement;stopMedia();$('#magnifier').hidden=true;
 selectExercise(index);if(!selectedEx)return;
 $('#exerciseDialog').showModal();$('#exerciseDialog').scrollTop=0;
}
function syncExerciseKeys(){
 $('#exerciseKeys').textContent=S.teacher?'Скрыть ключ':'Показать ключ';$('#exerciseKeys').setAttribute('aria-pressed',S.teacher);
 if($('#keyArea'))$('#keyArea').hidden=!S.teacher;
}
function fullExercisePage(on){
 window.ExerciseSource.change($('#exerciseBody'),{full:!!on});
 $('#exercisePage').hidden=!on;$('#exerciseBody').classList.toggle('full-source',on);
 $('#exerciseFullPage').textContent=on?'Только задание':'Вся страница';$('#exerciseFullPage').setAttribute('aria-pressed',on);
}
function setExerciseZoom(value){
 exerciseZoom=Math.max(.75,Math.min(3,value));for(const el of $$('#exerciseBody .crop,#exercisePage'))el.style.width=(exerciseZoom*100)+'%';
 window.ExerciseSource.change($('#exerciseBody'),{zoom:exerciseZoom});
 $('#exerciseZoomFit').textContent=Math.round(exerciseZoom*100)+'%';$('#exerciseZoomOut').disabled=exerciseZoom<=.75;$('#exerciseZoomIn').disabled=exerciseZoom>=3;
}
$('#exerciseZoomOut').onclick=()=>setExerciseZoom(exerciseZoom-.25);$('#exerciseZoomIn').onclick=()=>setExerciseZoom(exerciseZoom+.25);$('#exerciseZoomFit').onclick=()=>setExerciseZoom(1);
$('#closeExercise').onclick=()=>$('#exerciseDialog').close();
$('#exerciseDialog').addEventListener('close',()=>{stopMedia();persist();exerciseTrigger?.isConnected&&exerciseTrigger.focus({preventScroll:true})});
$('#exerciseDialog').addEventListener('click',e=>{if(e.target===$('#exerciseDialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});
$('#exerciseFullPage').onclick=()=>fullExercisePage($('#exercisePage').hidden);
$('#exerciseKeys').onclick=()=>{S.teacher=!S.teacher;syncExerciseKeys();$('#teacherToggle').textContent=S.teacher?'Ключи: показаны':'Ключи: скрыты';$('#teacherToggle').setAttribute('aria-pressed',S.teacher);$('#teacherToggle').classList.toggle('selected',S.teacher)};
function exerciseAudio(){
 const reviewed=window.B1PlusOpener.has(recordId(selectedEx));
 window.B1PlusOpener.show(reviewed&&selectedEx.label==='1');
 if(reviewed&&selectedEx.label==='2'){$('#exerciseMedia').innerHTML='';return}
 if(reviewed){$('#exerciseMedia').innerHTML='<button id="exerciseAllMedia">Все аудио и видео урока</button>';$('#exerciseAllMedia').onclick=()=>{$('#exerciseDialog').close();$('#mediaFilter').value='lesson';showView('media');renderMedia()};return}

 const tracks=mediaFor('lesson'),exact=tracks.filter(m=>m.track&&selectedEx?.text.includes(m.track));
 const media=exact.length?exact:tracks.filter(m=>m.type==='audio').slice(0,2);
 $('#exerciseMedia').innerHTML=media.map(m=>`<div class="exercise-track"><label>${esc(mediaTitle(m))}<${m.type==='video'?'video':'audio'} controls preload="none" src="${url(m.path)}"></${m.type==='video'?'video':'audio'}></label><label>Скорость <select data-ex-speed><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option></select></label><button data-ex-loop aria-pressed="false">Повтор</button></div>`).join('')+(tracks.length?'<button id="exerciseAllMedia">Все аудио и видео урока</button>':'');
 if(!exact.length&&tracks.length)$('#exerciseMedia').innerHTML='<details><summary>Медиа урока</summary>'+$('#exerciseMedia').innerHTML+'</details>';
 const missing=(page().missingAudio||[]).filter(track=>selectedEx?.text.includes(track));
 if(missing.length)$('#exerciseMedia').innerHTML+='<p class="teacher-note">Запись '+esc(missing.join(', '))+' отсутствует в предоставленных материалах.</p>';
 $$('[data-ex-loop]').forEach(b=>b.onclick=()=>{const player=b.closest('.exercise-track').querySelector('audio,video');player.loop=!player.loop;b.setAttribute('aria-pressed',player.loop);b.classList.toggle('selected',player.loop)});
 if($('#exerciseAllMedia'))$('#exerciseAllMedia').onclick=()=>{$('#exerciseDialog').close();$('#mediaFilter').value='lesson';showView('media');renderMedia()};
 $$('[data-ex-speed]').forEach(el=>el.onchange=()=>el.closest('.exercise-track').querySelector('audio,video').playbackRate=+el.value);bindExclusivePlayers();
}
function focusExercise(){
 const body=$('#exerciseBody'),left=body.querySelector('.exercise-source'),right=body.querySelector('.exercise-response');
 if(!left||!right)return;
 const instruction=body.querySelector('.inline-instruction');if(instruction){instruction.textContent='Выбери варианты или заполни ответы по оригиналу слева.';right.prepend(instruction)}
 const controls=[...left.querySelectorAll('.page-choice-group,[data-inline]')];
 if(controls.length){
  const list=document.createElement('div');list.className='focus-answer-list';
  for(const el of controls){const row=document.createElement('div'),label=document.createElement('label');label.className='focus-answer-label';label.textContent=el.getAttribute('aria-label');if(el.tagName==='INPUT'){el.id='focus-'+el.dataset.inline;label.htmlFor=el.id}row.append(label,el);list.append(row)}
  right.insertBefore(list,right.querySelector('.inline-tools'));
 }
 window.ExerciseSource.columns($('#exerciseDialog'),body,left,right);
 window.ExerciseSource.mount(left,recordId(selectedEx));
}
function selectExercise(index){
 window.CourseFocus?.reset($('#exerciseDialog'));
 const p=page();selectedEx=p.exercises[index];
 if(!selectedEx){$('#exerciseBody').innerHTML='';$('#exerciseMedia').innerHTML='';if($('#exerciseDialog').open)$('#exerciseDialog').close();quickMedia();return}
 const e=selectedEx;S.ex=e.label;const state=answerState(e),key=getKey(e),spec=I.spec(e,key),auto=spec.mode==='auto';state.revealed=state.revealed||{};
 $('#exerciseTitle').textContent=`Упражнение ${e.displayLabel||e.label}`;$('#exerciseLocation').textContent=`${S.book==='sb'?'Student’s Book':'Workbook'} · ${p.lesson} · стр. ${p.page}`;
 syncExerciseKeys();
 $$('[data-ex-index]').forEach(b=>{b.classList.toggle('selected',+b.dataset.exIndex===index);b.classList.toggle('active',+b.dataset.exIndex===index);b.setAttribute('aria-pressed',+b.dataset.exIndex===index)});
 let html=`<div class="exercise-source">${cropHTML(e)}<div id="exercisePage" hidden><img src="${url(p.image)}" alt="Вся страница ${p.page}"></div></div><div class="exercise-response">`;
 if(auto){
  const kinds=new Set(spec.items.map(f=>f.kind));
  html+=`<p class="instruction">${kinds.has('order')?'Собери предложения: нажимай или перетаскивай слова. Чтобы убрать слово, нажми на него в ответе.':kinds.has('match')?'Выбери соответствие для каждого номера. Можно нажимать на варианты или перетаскивать их в поле ответа.':kinds.has('choice')?'Выбери правильные варианты и нажми «Проверить».':'Заполни ответы по номерам из задания и нажми «Проверить».'}</p>`;
  html+=spec.items.map((f,i)=>{const v=state.values[f.n]||'';return `<section class="answerrow" data-n="${esc(f.n)}"><label for="ans${i}"><span class="num">${esc(f.n)}</span> ${f.kind==='order'?'Собери предложение':'Твой ответ'}</label>${f.kind==='order'?`<div class="sentence-answer" data-sentence="${esc(f.n)}" aria-label="Собранное предложение ${esc(f.n)}"></div><div class="wordbank" data-bank="${esc(f.n)}"></div>`:''}<input id="ans${i}" data-answer="${esc(f.n)}" value="${esc(v)}" autocomplete="off" spellcheck="false" aria-describedby="feedback${i}" placeholder="${f.kind==='order'?'Можно также написать ответ':'Ответ'}">${f.options?`<div class="choicegroup" role="group" aria-label="Варианты для ответа ${esc(f.n)}">${f.options.map(o=>`<button type="button" data-choice="${esc(o.value)}" data-for="${esc(f.n)}" draggable="${f.kind==='match'||f.kind==='bank'}" aria-pressed="false">${esc(o.label)}</button>`).join('')}</div>`:''}<div class="answer-feedback"><span id="feedback${i}" class="feedback" aria-live="polite"></span><button type="button" data-reveal="${esc(f.n)}" class="reveal-one">Показать ответ</button></div></section>`}).join('');
  html+='<div class="actions"><button id="check" class="primary">Проверить</button><button id="retryMistakes">Повторить ошибки</button><button id="retry">Начать заново</button></div><p id="checkResult" class="statusline" role="status"></p>';
 }else{
  html+='<p class="instruction">Выполни задание по оригиналу. Для устного ответа подготовь реплики, для письменного — запиши свой вариант.</p><label for="freeNote">Твой ответ или заметки</label><textarea id="freeNote" class="note" placeholder="Напиши ответ…">'+esc(state.note)+'</textarea><p class="teacher-note">Это задание проверяется с преподавателем или по образцу в ключе.</p>';
 }
 html+=`<div class="actions"><button id="done" class="${state.done?'selected':''}">${state.done?'✓ Выполнено':auto?'Отметить после сверки':'Отметить выполненным'}</button><button id="exercisePrevious" ${index===0?'disabled':''}>← Назад</button><button id="exerciseNext">Следующее →</button></div><div id="keyArea" ${S.teacher?'':'hidden'}>${key?`<h3>Ключ</h3>${key.correctionNote?`<p class="source-note">${esc(key.correctionNote)}</p>`:''}<div class="keybox">${esc(key.items?.length?key.items.map(q=>q.n+'. '+q.answer).join('\n'):key.raw||'Сверь ответы с оригинальным ключом ниже.')}</div>${key.images?.length?`<details><summary>Страницы оригинального ключа к уроку</summary>${key.images.map(src=>`<a href="${url(src)}" target="_blank" rel="noopener"><img loading="lazy" src="${url(src)}" alt="Оригинальный ключ к уроку" style="width:100%"></a>`).join('')}</details>`:''}<a href="${url(key.pdf)}#page=${key.pdfPage}" target="_blank" rel="noopener">Оригинальный ключ ↗</a>`:'<p>Отдельный ключ не привязан. Ответ можно обсудить с преподавателем.</p><button id="openKeys">Материалы преподавателя</button>'}</div>`;
 const refs=[...new Set([...[...e.text.matchAll(/(?:page|pages)\s+(\d{1,3})/gi)].map(m=>Number(m[1])),...(e.relatedPages||[])])].filter(n=>n!==p.page);
 if(refs.length)html+='<div class="source-references"><h4>Материалы к заданию</h4>'+refs.map(n=>D.books.sb.pages.some(p=>p.page===n)?`<button data-source-page="${n}">Student’s Book · стр. ${n} →</button>`:`<p>Student’s Book · стр. ${n} ещё не добавлена.</p>`).join('')+'</div>';
 $('#exerciseBody').innerHTML=html+'</div>';$$('[data-source-page]').forEach(b=>b.onclick=()=>{$('#exerciseDialog').close();S.book='sb';go(b.dataset.sourcePage)});setExerciseZoom(1);fullExercisePage(false);$('.cropZoom').onclick=()=>fullExercisePage(true);focusExercise();
 function invalidate(n){state.done=false;state.score=null;clearFeedback();persist()}
 function inputFor(n){return $$('[data-answer]').find(x=>x.dataset.answer===n)}
 function put(n,v){const input=inputFor(n);input.value=v;state.values[n]=v;invalidate(n);syncChoices()}
 $$('[data-answer]').forEach(input=>{input.oninput=()=>{state.values[input.dataset.answer]=input.value;invalidate(input.dataset.answer);syncChoices();const f=spec.items.find(f=>f.n===input.dataset.answer);if(f?.kind==='order')renderTiles(f,state)};input.ondragover=ev=>ev.preventDefault();input.ondrop=ev=>{ev.preventDefault();const n=input.dataset.answer;if(dragTile?.n===n){if(dragTile.value!==undefined)put(n,dragTile.value);else addTile(spec.items.find(f=>f.n===n),state,dragTile.id)}dragTile=null}});
 $$('[data-choice]').forEach(b=>{b.onclick=()=>put(b.dataset.for,b.dataset.choice);b.ondragstart=ev=>{dragTile={n:b.dataset.for,value:b.dataset.choice};ev.dataTransfer.setData('text/plain',b.dataset.choice)};b.ondragend=()=>dragTile=null});
 for(const f of spec.items)if(f.kind==='order')renderTiles(f,state);
 $$('[data-reveal]').forEach(b=>b.onclick=()=>{const f=spec.items.find(f=>f.n===b.dataset.reveal);state.revealed[f.n]=true;state.done=false;const row=b.closest('.answerrow');row.classList.remove('incorrect','correct');row.querySelector('.feedback').textContent='Ответ: '+f.answer;row.classList.add('revealed');updateProgress();persist()});
 if(auto){$('#check').onclick=()=>check(spec,state);$('#retryMistakes').onclick=()=>{for(const f of spec.items)if(!I.matches(state.values[f.n]||'',f.answer)||state.revealed[f.n]){delete state.values[f.n];delete state.revealed[f.n]}state.done=false;selectExercise(index);updateProgress();persist()};$('#retry').onclick=()=>{state.values={};state.revealed={};state.done=false;state.score=null;selectExercise(index);updateProgress();persist()}}
 if($('#freeNote'))$('#freeNote').oninput=ev=>{state.note=ev.target.value;state.done=false;updateProgress();persist()};
 $('#done').onclick=()=>{state.done=!state.done;selectExercise(index);updateProgress();persist()};
 $('#exercisePrevious').onclick=()=>{selectExercise(index-1);$('#exerciseDialog').scrollTop=0};
 $('#exerciseNext').onclick=()=>{if(index<p.exercises.length-1)selectExercise(index+1);else{const nx=pages()[pages().indexOf(p)+1];if(nx)go(nx.page);else toast('Это последнее задание книги.')}$('#exerciseDialog').scrollTop=0};
 if($('#openKeys'))$('#openKeys').onclick=()=>resources(true);
 syncChoices();for(const f of spec.items)if(state.revealed[f.n]){const row=$$('.answerrow').find(r=>r.dataset.n===f.n);row.classList.add('revealed');row.querySelector('.feedback').textContent='Ответ: '+f.answer}
 quickMedia();exerciseAudio();persist();window.ExercisePlay.speakout({dialog:$('#exerciseDialog'),id:recordId(e),page:p,spec,text:e.text});
 window.B1PlusOpener.decorate({id:recordId(e),state,body:$('#exerciseBody'),persist,updateProgress});
 focusDialog();
 window.B1PlusOpener.afterFocus(recordId(e));
}

function tileOrder(f,value){const words=String(value||'').trim().split(/\s+/).filter(Boolean),used=new Set(),ids=[];for(const word of words){const id=f.tokens.findIndex((t,i)=>!used.has(i)&&t===word);if(id<0)return [];used.add(id);ids.push(id)}return ids}
function setTiles(f,state,ids){const keyboardTile=document.activeElement?.matches('[data-tile],[data-used]');state.values[f.n]=ids.map(i=>f.tokens[i]).join(' ');state.done=false;const input=$$('[data-answer]').find(x=>x.dataset.answer===f.n);input.value=state.values[f.n];clearFeedback();renderTiles(f,state);if(keyboardTile){const bank=$$('[data-bank]').find(x=>x.dataset.bank===f.n);(bank.querySelector('button:not(:disabled)')||input).focus({preventScroll:true})}persist()}
function addTile(f,state,id){const ids=tileOrder(f,state.values[f.n]);if(!ids.includes(id))setTiles(f,state,[...ids,id])}
function renderTiles(f,state){
 const ids=tileOrder(f,state.values[f.n]),box=$$('[data-sentence]').find(x=>x.dataset.sentence===f.n),bank=$$('[data-bank]').find(x=>x.dataset.bank===f.n);if(!box)return;
 box.innerHTML=ids.length?ids.map((id,i)=>`<button type="button" draggable="true" data-used="${i}" aria-label="Убрать ${esc(f.tokens[id])}">${esc(f.tokens[id])}</button>`).join(''):'<span>Нажми на слова или перетащи их сюда</span>';
 bank.innerHTML=f.tokens.map((w,id)=>({w,id})).sort((a,b)=>a.w.localeCompare(b.w)||a.id-b.id).map(t=>`<button type="button" draggable="true" data-tile="${t.id}" ${ids.includes(t.id)?'disabled':''}>${esc(t.w)}</button>`).join('');
 bank.querySelectorAll('[data-tile]').forEach(b=>{b.onclick=()=>addTile(f,state,+b.dataset.tile);b.ondragstart=ev=>{dragTile={n:f.n,id:+b.dataset.tile};ev.dataTransfer.setData('text/plain',b.textContent)};b.ondragend=()=>dragTile=null});
 box.querySelectorAll('[data-used]').forEach(b=>{b.onclick=()=>setTiles(f,state,ids.filter((_,i)=>i!==+b.dataset.used));b.ondragstart=ev=>{dragTile={n:f.n,id:ids[+b.dataset.used]};ev.dataTransfer.setData('text/plain',b.textContent)};b.ondragend=()=>dragTile=null});
 box.ondragover=ev=>ev.preventDefault();box.ondrop=ev=>{ev.preventDefault();if(dragTile?.n===f.n&&dragTile.id!==undefined){const next=ids.filter(id=>id!==dragTile.id),target=ev.target.closest('[data-used]'),at=target?next.indexOf(ids[+target.dataset.used]):next.length;next.splice(at<0?next.length:at,0,dragTile.id);setTiles(f,state,next)}dragTile=null};
}
function syncChoices(){$$('[data-choice]').forEach(b=>{const on=I.normalize(answerState().values[b.dataset.for]||'')===I.normalize(b.dataset.choice);b.classList.toggle('selected',on);b.setAttribute('aria-pressed',on)})}
function clearFeedback(){$$('.answerrow').forEach(r=>{r.classList.remove('correct','incorrect','revealed');r.querySelector('.feedback').textContent='';r.querySelector('input').removeAttribute('aria-invalid')});if($('#checkResult'))$('#checkResult').textContent='';updateProgress()}
function check(spec,state){let right=0;$$('.answerrow').forEach(r=>{const f=spec.items.find(f=>f.n===r.dataset.n),v=state.values[f.n]||'',ok=I.matches(v,f.answer);if(ok)right++;r.querySelector('input').setAttribute('aria-invalid',!ok);r.classList.remove('revealed');r.classList.toggle('correct',ok);r.classList.toggle('incorrect',!ok);r.querySelector('.feedback').textContent=ok?(state.revealed[f.n]?'✓ Верно, с подсказкой':'✓ Верно'):v.trim()?'Пока неверно. Попробуй ещё раз.':'Заполни ответ'});const helped=spec.items.some(f=>state.revealed[f.n]);state.done=right===spec.items.length&&!helped;state.score=right;state.total=spec.items.length;$('#checkResult').textContent=`Верно: ${right} из ${spec.items.length}${helped?' · Есть подсказки: нажми «Повторить ошибки», чтобы закрепить самостоятельно.':state.done?' · Всё выполнено!':''}`;updateProgress();persist()}
function updateProgress(){const p=page(),n=p.exercises.filter(e=>answers[recordId(e)]?.done).length;$('#pageProgress').textContent=`${n} / ${p.exercises.length} выполнено`;$$('#exerciseNav [data-ex-index]').forEach(b=>{const e=p.exercises[+b.dataset.exIndex],done=answers[recordId(e)]?.done;b.textContent=(e.displayLabel||e.label)+(done?' ✓':'')});$$('#hotspots [data-ex-index]').forEach(b=>b.classList.toggle('done',!!answers[recordId(p.exercises[+b.dataset.exIndex])]?.done));if($('#done')){$('#done').classList.toggle('selected',!!answerState().done);$('#done').textContent=window.B1PlusOpener.has(recordId(selectedEx))?(answerState().done?'✓ Обсудили':'Отметить: обсудили'):(answerState().done?'✓ Выполнено':'Отметить после сверки')}}
function mediaFor(scope){const pg=page(),lesson=pg.lesson.replace(/ (Grammar|Mediation)$/,''),u=Number(/^[1-8]/.exec(lesson)?.[0]||S.unit);return D.media.filter(m=>{if(scope==='all')return true;if(m.book!==S.book&&m.type!=='video')return false;if(scope==='unit')return Number.isFinite(u)?m.unit===u:m.pages?.includes(pg.page);if(pg.group==='mediation')return m.lesson===lesson&&m.track.startsWith('MB');if(pg.group==='vocabulary')return m.track.startsWith('VB')&&pg.text.includes(m.track);return m.lesson===lesson&&!m.track.startsWith('MB')||(m.book===S.book&&m.pages?.includes(pg.page))})}
function mediaTitle(m){if(m.type==='video')return `${m.unit} · ${m.name.includes('Vlogs')?'BBC Vlog':/Street/i.test(m.name)?'BBC Street Interviews':'BBC Programme'}`;return `${m.book==='sb'?'SB':'WB'} · ${m.lesson||'Unit '+m.unit} · ${m.track}`}
function quickMedia(){const tracks=mediaFor('lesson'),audio=tracks.filter(m=>m.type==='audio');let relevant=audio.filter(m=>selectedEx?.text.includes(m.track));if(!relevant.length)relevant=audio.slice(0,2);$('#quickMedia').innerHTML=tracks.length?`<h3>Медиа урока ${esc(page().lesson)}</h3>${relevant.slice(0,3).map(m=>`<label>${esc(mediaTitle(m))}</label><audio controls preload="none" src="${url(m.path)}"></audio>`).join('')}<button id="allLessonMedia">Все аудио и видео урока (${tracks.length})</button>`:'<p class="teacher-note">'+(page().missingAudio?.length?'Запись '+esc(page().missingAudio.join(', '))+' отсутствует в предоставленных материалах.':'Медиа ищи во вкладке «Аудио и видео» по юниту.')+'</p>';if($('#allLessonMedia'))$('#allLessonMedia').onclick=()=>{if($('#exerciseDialog').open)$('#exerciseDialog').close();$('#mediaFilter').value='lesson';showView('media');renderMedia()};bindExclusivePlayers();lessonMaterials()}
function showView(view){S.view=view;$('#pageView').hidden=view!=='page';$('#mediaView').hidden=view!=='media';$('#pageTab').classList.toggle('selected',view==='page');$('#mediaTab').classList.toggle('selected',view==='media')}
function renderMedia(){stopMedia();const scope=$('#mediaFilter').value,search=$('#mediaSearch').value.trim().toLowerCase(),items=mediaFor(scope).filter(m=>(m.name+' '+m.track+' '+m.lesson).toLowerCase().includes(search));$('#mediaList').innerHTML=items.length?items.map((m,i)=>window.B1PlusOpener.isMedia(m)?window.B1PlusOpener.libraryHTML():`<article class="mediaitem"><div><h3>${esc(mediaTitle(m))}</h3><p>${esc(m.name)}</p><a href="${url(m.path)}" download>Скачать файл</a></div><div><${m.type==='video'?'video':'audio'} id="player${i}" controls preload="none" src="${url(m.path)}"></${m.type==='video'?'video':'audio'}><div class="playertools" data-player="player${i}"><label>Скорость <select data-speed><option value="0.75">0.75×</option><option value="0.9">0.9×</option><option value="1" selected>1×</option><option value="1.1">1.1×</option><option value="1.25">1.25×</option></select></label><button data-back>−5 с</button><button data-a>Начало A</button><button data-b>Конец B</button><button data-loop aria-pressed="false">Повтор A–B</button><output>Фрагмент не выбран</output></div></div></article>`).join(''):'<p class="instruction">Для выбранного урока файлов нет. Выбери «Всего юнита» или «Всего курса».</p>';$$('.playertools').forEach(t=>{const p=$('#'+t.dataset.player);let a=0,b=null,loop=false;const status=()=>{t.querySelector('output').textContent=`A ${a.toFixed(1)} с · B ${b===null?'не задано':b.toFixed(1)+' с'}${loop?' · повтор':''}`};t.querySelector('[data-speed]').onchange=e=>p.playbackRate=+e.target.value;t.querySelector('[data-back]').onclick=()=>p.currentTime=Math.max(0,p.currentTime-5);t.querySelector('[data-a]').onclick=()=>{a=p.currentTime;status()};t.querySelector('[data-b]').onclick=()=>{if(p.currentTime>a+.2){b=p.currentTime;status()}else toast('Конец фрагмента должен быть позже начала.')};t.querySelector('[data-loop]').onclick=e=>{if(b===null){toast('Сначала отметь начало A и конец B при прослушивании.');return}loop=!loop;e.target.classList.toggle('selected',loop);e.target.setAttribute('aria-pressed',loop);status()};p.ontimeupdate=()=>{if(loop&&b!==null&&p.currentTime>=b)p.currentTime=a}});window.B1PlusOpener.bindLibrary(()=>{S.book='sb';go(7,'1');openExercise(0)});bindExclusivePlayers()}
function bindExclusivePlayers(){$$('audio,video').forEach(p=>{p.onplay=()=>$$('audio,video').forEach(other=>{if(other!==p)other.pause()});p.onerror=()=>toast('Не удалось загрузить запись. Проверь соединение и попробуй ещё раз.')})}
function modal(title,html){$('#modalTitle').textContent=title;$('#modalBody').innerHTML=html;$('#modal').showModal();$('#modalBody .cropZoom')?.remove()}
function resources(keys=false,options={}){window.SpeakoutMaterials.open({books:D.resources,answers,persist,stopMedia,bindExclusivePlayers,esc,url,keys,...options})}
function lessonMaterials(){
 const entries=window.SPEAKOUT_MATERIALS?.items||[],lesson=page().lesson,unit=/^[1-8]/.exec(lesson)?.[0];
 if(!unit)return;
 const cards=entries.filter(r=>r.lesson===lesson&&!r.teacher);
 const container=document.createElement('div');container.className='lesson-materials';
 container.innerHTML=(cards.length?`<button id="lessonWorksheets">Доп. задания ${esc(lesson)} (${cards.length})</button>`:'')+`<button id="lessonTests">Тесты Unit ${unit}</button>`;
 $('#quickMedia').append(container);
 if($('#lessonWorksheets'))$('#lessonWorksheets').onclick=()=>resources(false,{category:'photocopiables',unit,query:lesson});
 $('#lessonTests').onclick=()=>resources(false,{category:'tests',unit});
}

// Drawing coordinates are normalized to the printed page, so they survive resizing.
function boardKey(){return `${S.book}:${S.page}`}function strokes(){return drawing[boardKey()]||(drawing[boardKey()]=[])}
function drawBoard(){const c=$('#board'),frame=$('#pageFrame');if(!c||!frame)return;const rect=frame.getBoundingClientRect();if(!rect.width||!rect.height)return;c.width=Math.round(rect.width*devicePixelRatio);c.height=Math.round(rect.height*devicePixelRatio);const ctx=c.getContext('2d');ctx.scale(c.width,c.height);for(const st of [...strokes(),...(stroke?[stroke]:[])]){ctx.globalAlpha=st.type==='marker'?.35:1;if(st.type==='cover'){const f=st.points[0],l=st.points.at(-1);ctx.fillStyle='#7c2340';ctx.fillRect(Math.min(f[0],l[0]),Math.min(f[1],l[1]),Math.abs(l[0]-f[0]),Math.abs(l[1]-f[1]));continue}ctx.strokeStyle=st.type==='marker'?'#ffc03c':'#a6173d';ctx.lineWidth=st.type==='marker'?.016:.003;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();st.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}ctx.globalAlpha=1}
function setTool(t){if(S.tool!==t)finishStroke();S.tool=t;$('#magnifier')&&( $('#magnifier').hidden=true);$('#board').style.cursor=t==='hand'?'grab':t==='pointer'?'default':'crosshair';$('#board').style.pointerEvents=t==='pointer'?'none':'auto';$('#board').style.zIndex=t==='pointer'?'1':'3';$('#hotspots').hidden=t!=='pointer';$$('[data-tool]').forEach(b=>b.classList.toggle('selected',b.dataset.tool===t))}
const board=$('#board');function point(ev){const r=board.getBoundingClientRect();return [Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(ev.clientY-r.top)/r.height))]}
function finishStroke(){if(stroke){(drawing[strokePage]||(drawing[strokePage]=[])).push(stroke);stroke=null;strokePointer=null;drawBoard();persist()}}
board.onpointerdown=ev=>{if(S.tool==='pointer'||stroke||panStart)return;board.setPointerCapture(ev.pointerId);if(S.tool==='hand'){panStart={x:ev.clientX,y:ev.clientY,left:$('#pageScroll').scrollLeft,top:$('#pageScroll').scrollTop};board.style.cursor='grabbing';ev.preventDefault();return}strokePage=boardKey();strokePointer=ev.pointerId;stroke={type:S.tool,points:[point(ev)]};drawBoard()};board.onpointermove=ev=>{if(panStart){$('#pageScroll').scrollLeft=panStart.left-(ev.clientX-panStart.x);$('#pageScroll').scrollTop=panStart.top-(ev.clientY-panStart.y);return}if(stroke&&ev.pointerId===strokePointer){stroke.points.push(point(ev));drawBoard()}};board.onpointerup=ev=>{if(panStart){panStart=null;board.style.cursor='grab';return}if(stroke&&ev.pointerId===strokePointer)finishStroke()};board.onpointercancel=()=>{finishStroke();panStart=null;board.style.cursor=S.tool==='hand'?'grab':'crosshair';drawBoard()};$('#pageImage').onload=drawBoard;new ResizeObserver(drawBoard).observe($('#pageFrame'));$$('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));$('#undo').onclick=()=>{finishStroke();strokes().pop();drawBoard();persist()};let lastDrawing=null;$('#clearDrawing').onclick=()=>{finishStroke();if(strokes().length){lastDrawing=[boardKey(),[...strokes()]];drawing[boardKey()]=[];$('#clearDrawing').textContent='Вернуть рисунок'}else if(lastDrawing?.[0]===boardKey()){drawing[boardKey()]=lastDrawing[1];lastDrawing=null;$('#clearDrawing').textContent='Очистить'}drawBoard();persist()};$('#zoom').onclick=()=>modal(`${S.book==='sb'?'Student’s Book':'Workbook'} · стр. ${S.page}`,`<img src="${url(page().image)}" alt="Страница ${S.page}">`);
$$('[data-book]').forEach(b=>b.onclick=()=>{if(S.book===b.dataset.book)return;const lesson=page().lesson;S.book=b.dataset.book;const target=pages().find(p=>p.lesson===lesson)||pages().find(p=>belongs(p,S.unit))||pages()[0];go(target.page)});$('#unit').onchange=e=>{S.unit=e.target.value;const p=pages().find(p=>belongs(p,S.unit));if(p)go(p.page)};$('#pageSelect').onchange=e=>go(e.target.value);$('#prev').onclick=()=>go(pages()[pages().indexOf(page())-1].page);$('#next').onclick=()=>go(pages()[pages().indexOf(page())+1].page);$('#pageTab').onclick=()=>{stopMedia();showView('page')};$('#mediaTab').onclick=()=>{stopMedia();showView('media');renderMedia()};$('#mediaFilter').onchange=renderMedia;$('#mediaSearch').oninput=renderMedia;$('#teacherToggle').onclick=()=>{S.teacher=!S.teacher;$('#teacherToggle').textContent=S.teacher?'Ключи: показаны':'Ключи: скрыты';$('#teacherToggle').classList.toggle('selected',S.teacher);$('#teacherToggle').setAttribute('aria-pressed',S.teacher);if($('#keyArea'))$('#keyArea').hidden=!S.teacher;syncExerciseKeys()};$('#presentToggle').onclick=()=>{document.body.classList.toggle('present');$('#presentToggle').setAttribute('aria-pressed',document.body.classList.contains('present'));drawBoard()};$('#focus').onclick=async()=>{try{if(!document.fullscreenElement)await document.documentElement.requestFullscreen();else await document.exitFullscreen()}catch{document.body.classList.toggle('present')}};$('#closeModal').onclick=()=>$('#modal').close();$('#resources').onclick=()=>resources();$('#help').onclick=()=>modal('Как провести урок',`<p><b>1.</b> Выбери Student’s Book или Workbook, юнит и урок. Номер страницы соответствует печатному учебнику.</p><p><b>2.</b> Нажми номер упражнения на странице. Откроется отдельное окно: выбирай варианты, соединяй ответы, собирай предложения или заполняй пропуски. «Проверить ответы» доступно у заданий с привязанным структурированным ключом. Устные и открытые задания проверяйте вместе.</p><p><b>3.</b> Во вкладке «Аудио и видео» находятся оригинальные записи. Выбери весь юнит, чтобы найти Vlog и видео урока D. Можно замедлить запись и повторять фрагмент A–B.</p><p><b>4.</b> Перо, маркер и шторка работают на странице. «Презентация» скрывает навигацию и увеличивает рабочую область. «Ключи» открывает ответы только по твоему нажатию.</p><p><b>5.</b> Ответы и пометки сохраняются в аккаунте и доступны на другом устройстве. Без входа они остаются только в этом браузере. «Скачать ответы» создаёт резервную копию. Кнопка «Сохранить ответы» подтверждает синхронизацию с аккаунтом.</p><p>Полные PDF, ключи, Teacher’s Book и дополнительные материалы доступны по кнопке «Материалы».</p>`);
$('#export').onclick=()=>{const payload={format:'speakout-b1plus-v1',date:new Date().toISOString(),answers,drawing};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));a.download=`speakout-b1plus-answers-${new Date().toISOString().slice(0,10)}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};$('#import').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;try{const d=JSON.parse(await f.text());if(d.format!=='speakout-b1plus-v1'||!d.answers||typeof d.answers!=='object')throw Error();for(const [k,v]of Object.entries(d.answers)){if((/^(sb|wb):\d+:[\w]+$/.test(k)||/^material:[a-z0-9-]+$/.test(k)&&window.SPEAKOUT_MATERIALS?.items.some(r=>'material:'+r.id===k))&&v&&typeof v==='object'&&v.values&&typeof v.values==='object')answers[k]=v}if(d.drawing&&typeof d.drawing==='object')for(const[k,v]of Object.entries(d.drawing)){if(/^(sb|wb):\d+$/.test(k)&&Array.isArray(v)&&v.every(s=>['pen','marker','cover'].includes(s.type)&&Array.isArray(s.points)&&s.points.length>0&&s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1))))drawing[k]=v}render();persist();toast('Ответы загружены.')}catch{toast('Не удалось прочитать файл ответов. Выбери JSON, сохранённый этим инструментом.')}ev.target.value=''};
let timer=null,deadline=0,remaining=180;function timerDisplay(){const n=Math.max(0,remaining);$('#clock').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}$('#minutes').onchange=()=>{clearInterval(timer);timer=null;remaining=Math.max(1,Math.min(90,+$('#minutes').value||3))*60;$('#timerToggle').textContent='Старт';timerDisplay()};$('#timerToggle').onclick=()=>{if(timer){clearInterval(timer);timer=null;$('#timerToggle').textContent='Продолжить'}else{if(remaining<=0)remaining=(+$('#minutes').value||3)*60;deadline=Date.now()+remaining*1000;$('#timerToggle').textContent='Пауза';timer=setInterval(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));timerDisplay();if(!remaining){clearInterval(timer);timer=null;$('#timerToggle').textContent='Старт';toast('Время задания закончилось.')}},250)}};
window.addEventListener('beforeunload',()=>{finishStroke();persist()});
window.addEventListener('pagehide',()=>{finishStroke();window.B1Store.flush()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')finishStroke()});
window.addEventListener('coursework-ink-restored',drawBoard);
const entry=new URLSearchParams(location.search);
if(['sb','wb'].includes(entry.get('book')))S.book=entry.get('book');
const entryUnit=Number(entry.get('unit'));
if(entryUnit>=1&&entryUnit<=8){S.unit=String(entryUnit);S.page=pages().find(p=>p.lesson===entryUnit+'A')?.page||8;S.ex='';}
const entryPage=Number(entry.get('page'));
if(entry.has('page')&&pages().some(p=>p.page===entryPage))S.page=entryPage;
if(entry.has('exercise'))S.ex=entry.get('exercise');
if(!['sb','wb'].includes(S.book))S.book='sb';if(!pages().some(p=>p.page===S.page))S.page=pages()[0].page;S.unit=page().group;render();

let pageZoom=100;function changeZoom(value){pageZoom=Math.min(300,Math.max(50,value));$("#pageFrame").style.width=pageZoom+"%";$("#zoomValue").textContent=pageZoom+"%";$("#zoomOut").disabled=pageZoom<=50;$("#zoomIn").disabled=pageZoom>=300;drawBoard()}$("#zoomOut").onclick=()=>changeZoom(pageZoom-25);$("#zoomIn").onclick=()=>changeZoom(pageZoom+25);$("#zoomFit").onclick=()=>{changeZoom(100);$("#pageScroll").scrollTo(0,0)};

let magnifierEnabled=true,lastPointer=null;
const lens=$("#magnifier"),lensContext=lens.getContext('2d'),pageFrame=$("#pageFrame"),pageScroll=$("#pageScroll");
pageFrame.classList.add('magnify');
function hideLens(){lens.hidden=true}
function showLens(ev){
 lastPointer={clientX:ev.clientX,clientY:ev.clientY};
 if(!magnifierEnabled||S.tool!=='pointer'||ev.pointerType==='touch'||ev.target.closest('button')){hideLens();return}
 const r=pageFrame.getBoundingClientRect(),img=$("#pageImage");
 if(!img.complete||!img.naturalWidth)return;
 const px=(ev.clientX-r.left)/r.width,py=(ev.clientY-r.top)/r.height;
 if(px<0||px>1||py<0||py>1){hideLens();return}
 const size=200,factor=2.4,sw=size/factor/r.width*img.naturalWidth,sh=size/factor/r.height*img.naturalHeight;
 lensContext.clearRect(0,0,400,400);lensContext.fillStyle='white';lensContext.fillRect(0,0,400,400);
 lensContext.drawImage(img,px*img.naturalWidth-sw/2,py*img.naturalHeight-sh/2,sw,sh,0,0,400,400);
 const c=$("#board"),cw=size/factor/r.width*c.width,ch=size/factor/r.height*c.height;
 lensContext.drawImage(c,px*c.width-cw/2,py*c.height-ch/2,cw,ch,0,0,400,400);
 let left=ev.clientX+24,top=ev.clientY-100;if(left+size>innerWidth-12)left=ev.clientX-size-24;top=Math.min(innerHeight-size-12,Math.max(12,top));
 lens.style.left=left+'px';lens.style.top=top+'px';lens.hidden=false;
}
pageFrame.addEventListener('pointermove',showLens);pageFrame.addEventListener('pointerleave',hideLens);pageScroll.addEventListener('scroll',hideLens);
$("#magnifierToggle").onclick=()=>{magnifierEnabled=!magnifierEnabled;$("#magnifierToggle").classList.toggle('selected',magnifierEnabled);$("#magnifierToggle").setAttribute('aria-pressed',magnifierEnabled);pageFrame.classList.toggle('magnify',magnifierEnabled);hideLens()};
pageScroll.addEventListener('wheel',ev=>{
 if(!['pointer','hand'].includes(S.tool)||ev.deltaY===0)return;
 ev.preventDefault();hideLens();
 const oldRect=pageFrame.getBoundingClientRect(),scrollRect=pageScroll.getBoundingClientRect();
 const fx=(ev.clientX-oldRect.left)/oldRect.width,fy=(ev.clientY-oldRect.top)/oldRect.height;
 const step=Math.abs(ev.deltaY)<40?5:10,newZoom=pageZoom+(ev.deltaY<0?step:-step);
 changeZoom(newZoom);
 const rect=pageFrame.getBoundingClientRect();
 pageScroll.scrollLeft+=rect.left+fx*rect.width-ev.clientX;
 pageScroll.scrollTop+=rect.top+fy*rect.height-ev.clientY;
},{passive:false});

if(entry.has('materials'))resources(false,{category:entry.get('materials'),unit:/^[1-8]$/.test(entry.get('materialUnit'))?entry.get('materialUnit'):'all',material:entry.get('material')});

window.addEventListener('coursework-restored',()=>{render();if($('#exerciseDialog').open&&selectedEx)selectExercise(page().exercises.indexOf(selectedEx));});


function focusTasks(){return pages().filter(p=>belongs(p,S.unit)).flatMap(p=>p.exercises.map(e=>{const id=S.book+':'+p.page+':'+e.label,r=answers[id];return {id,label:e.displayLabel||e.label,title:CourseFocus.title(e),page:p.page,done:!!r?.done,hasAnswer:!!(r?.note||Object.values(r?.values||{}).some(v=>String(v).trim()))}}));}
function focusOpen(id){const p=pages().find(p=>p.exercises.some(e=>S.book+':'+p.page+':'+e.label===id));if(!p)return;const i=p.exercises.findIndex(e=>S.book+':'+p.page+':'+e.label===id);go(p.page,p.exercises[i].label);openExercise(i);}
function focusHome(){if(!window.CourseFocus)return;CourseFocus.home({host:$('main'),page:S.page,course:'Speakout B1+',location:(S.book==='sb'?'Student’s Book':'Workbook')+' · Unit '+S.unit,title:D.units[Number(S.unit)-1]||$('#lessonTitle').textContent,items:focusTasks(),open:focusOpen,surfaces:[$('#pageView'),$('.lessonhead'),$('.worktabs')]});window.CourseQuests?.mount({course:'speakout-b1plus',book:S.book,page:S.page});}
function focusDialog(){if(!window.CourseFocus||!selectedEx)return;CourseFocus.mount({dialog:$('#exerciseDialog'),id:recordId(selectedEx),course:'Speakout B1+',title:'Exercise '+(selectedEx.displayLabel||selectedEx.label),instruction:CourseFocus.instruction(selectedEx),location:$('#exerciseLocation').textContent,tasks:focusTasks(),navigate:focusOpen,onClose:focusHome});}

window.SMHomeworkContext=()=>({book:S.book,page:S.page,unit:page().group});
