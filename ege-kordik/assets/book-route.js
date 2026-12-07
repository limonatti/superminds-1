(async()=>{'use strict';
const $=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>new Date(s+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
try{
 const responses=await Promise.all([fetch('assets/book-route.json?v=20261207-intensive-received'),fetch('assets/book-audit.json?v=20261207-intensive-received')]);
 if(responses.some(r=>!r.ok))throw Error('Материалы временно недоступны. Попробуй обновить страницу.');
 const [route,books]=await Promise.all(responses.map(r=>r.json()));
 let wi=Math.min(24,Math.max(0,(Number(new URLSearchParams(location.search).get('week'))||1)-1));
 $('weekSelect').innerHTML=route.weeks.map((w,i)=>`<option value="${i}">${w.n}. ${esc(w.theme)} · ${fmt(w.start)}</option>`).join('');
 function week(){const w=route.weeks[wi];$('weekSelect').value=wi;$('previousWeek').disabled=wi===0;$('nextWeek').disabled=wi===route.weeks.length-1;$('weekPosition').textContent=`${w.n} / ${route.weeks.length}`;
  $('week').innerHTML=`<p class="week-date">Неделя ${w.n} · ${fmt(w.start)} — ${fmt(w.end)}</p><h3>${esc(w.theme)}</h3>${w.n===1?'<p><a class="primary" href="week1.html">Открыть уроки и домашку первой недели →</a></p>':''}<div class="book-line"><strong>Открыть в книгах</strong><p>${esc(w.books)}</p></div><div class="session-grid">${w.lessons.map((s,i)=>`<div class="session"><p class="eyebrow">Занятие ${i+1} · 60 минут</p><p>${esc(s)}</p></div>`).join('')}</div><h3>Пять домашних работ</h3><p class="muted">Каждая — 25–30 минут вместе с повторением и устной практикой. Выполнять последовательно после соответствующих уроков.</p><ol class="homework">${w.homework.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="checkpoint"><strong>Проверяем:</strong> ${esc(w.check)}</p>${w.extra?`<p class="muted"><strong>Дополнение / условие:</strong> ${esc(w.extra)}</p>`:''}`;
  const url=new URL(location);url.searchParams.set('week',w.n);history.replaceState(null,'',url);
 }
 $('weekSelect').onchange=()=>{wi=Number($('weekSelect').value);week()};$('previousWeek').onclick=()=>{if(wi>0){wi--;week()}};$('nextWeek').onclick=()=>{if(wi<24){wi++;week()}};
 function catalog(){const q=$('bookSearch').value.trim().toLowerCase(),f=$('bookFilter').value;const list=books.filter(b=>`${b.title} ${b.edition}`.toLowerCase().includes(q)&&(f==='all'||f==='priority'&&['Скачать в первую очередь','Заменить при возможности','Добавить следующим этапом'].includes(b.priority)||f==='available'&&b.availability!=='missing'||f==='different'&&b.availability==='different'));$('bookCount').textContent=`${list.length} из ${books.length} позиций`; $('bookList').innerHTML=list.map(b=>`<article class="book-row"><div><span class="badge">${esc(b.priority)}</span><h3>${b.n}. ${esc(b.title)}</h3><p class="muted">${esc(b.edition)}</p></div><div>${b.receivedEdition?`<p><strong>Получено:</strong> ${esc(b.receivedEdition)}</p>`:''}<p>${esc(b.localStatus)}</p>${b.editionNotes?.length?`<details><summary>Что проверено и что отличается</summary><ul>${b.editionNotes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></details>`:''}${b.n===8?'<p class="muted">Автор печатной книги: Stuart Redman.</p>':''}</div></article>`).join('')||'<p>Совпадений нет. Попробуй другое название.</p>'}
 $('bookSearch').oninput=catalog;$('bookFilter').onchange=catalog;week();catalog();
}catch(e){$('week').innerHTML='<p role="alert">'+esc(e.message)+'</p>';}
})();
