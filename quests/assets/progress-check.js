/* Optional assessment layer. Existing quest controls and answer namespaces stay intact. */
(function(root){
'use strict';
const Q=root.AcademyQuest;if(Q.kind!=='progress-check')return;
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const current=()=>Q.tasks[Number($('#taskPicker').value)||0],key=t=>'quest:'+Q.id+':'+t.id,store=()=>root.QuestPlayer?.getStore(),record=t=>store()?.records[key(t)]||{},open=t=>['writing','dialogue'].includes(t.type),match=(v,r)=>root.QuestPlayer.matches(v,r);
function save(t,assessment){const s=store();if(!s||s.user===undefined)return false;s.set(key(t),{...record(t),assessment,quest:Q.id,version:1});return true;}
function summary(){
 return Q.skills.map(skill=>{const tasks=Q.tasks.filter(t=>t.skill===skill.id),closed=tasks.filter(t=>!open(t));let total=0,independent=0,supported=0,unanswered=0,practice=0,transfer=0,transferTotal=0;
  for(const t of closed){const r=record(t),a=r.assessment;total+=t.rows.length;t.rows.forEach((row,i)=>{if(!a?.first){unanswered++;}else if(a.first.correct[i]){if(a.first.supportUsed)supported++;else independent++;}if(match(r.values?.[i],row))practice++;});if(t.transfer){transferTotal++;if(a?.transfer?.firstCorrect)transfer++;}}
  return {id:skill.id,title:skill.title,total,independent,supported,unanswered,practice,transfer,transferTotal,open:tasks.some(open)};
 });
}
function reportHTML(){return '<h3>Your learning report</h3><p>First attempts stay separate from later practice. A transcript or hint makes that first attempt supported. Open speaking and writing need teacher feedback.</p><div class="skill-report">'+summary().map(s=>`<section><h4>${esc(s.title)}</h4>${s.total?`<p><strong>${s.independent}/${s.total}</strong> correct independently on the first attempt</p><p>${s.supported} correct with support · ${s.unanswered} not yet submitted</p><p>Current practice: ${s.practice}/${s.total} correct</p>${s.transferTotal?`<p>New examples: ${s.transfer}/${s.transferTotal} correct on the first try</p>`:''}${s.independent<s.total?'<p class="review-note">Next step: revisit the explanations, then try the new example for this skill.</p>':'<p class="review-note">Next step: use this skill in your spoken or written response.</p>'}`:''}${s.open?'<p>Saved open response: discuss the criteria and examples with your teacher. No automatic language grade.</p>':''}</section>`).join('')+'</div>';}
function renderReport(){let el=$('#skillReport');if(!el){el=document.createElement('section');el.id='skillReport';$('#outcomes').before(el);}el.innerHTML=reportHTML();}
function renderReview(){
 const t=current(),r=record(t),a=r.assessment||{};let el=$('#progressReview');if(!el){el=document.createElement('section');el.id='progressReview';$('#fragment').before(el);}el.replaceChildren();
 if(open(t)){if(t.modelAnswer){el.innerHTML=`<details><summary>Compare with one possible response</summary><p class="review-note">This is an example, not the only correct answer. Save your own response first.</p><p class="passage">${esc(t.modelAnswer)}</p></details>`;}return;}
 $('#checkAnswers').textContent=a.first?'Check practice answers':'Submit first attempt';
 if(!a.first){el.innerHTML='<p class="review-note">Your first submission will be kept in your learning report. You can practise again afterwards. Hints and transcripts are available; using them will be recorded as support.</p>';return;}
 el.innerHTML=`<p class="attempt-status">First attempt saved${a.first.supportUsed?' with support':''}. Changing or clearing practice answers does not overwrite it.</p><details><summary>Answers and explanations</summary><ol>${t.rows.map(row=>`<li><strong>${esc(row.prompt)}</strong><p>${esc(row.accepted[0])}</p><p>${esc(row.explanation||t.hint)}</p></li>`).join('')}</ol></details>`;
 if(t.transfer){const tr=t.transfer,state=a.transfer||{},box=document.createElement('section');box.className='transfer-task';box.innerHTML=`<h3>Try a new example</h3><p>${esc(tr.prompt)}</p><div class="choices">${tr.options.map((o,i)=>`<button type="button" data-transfer="${i}" aria-pressed="${state.value===o}">${esc(o)}</button>`).join('')}</div><button type="button" id="checkTransfer">Check the new example</button><p id="transferFeedback" role="status">${state.checked?(match(state.value,tr)?'That fits. '+esc(tr.explanation):'Revisit the explanation, then try again.') :''}</p>`;el.append(box);
  box.querySelectorAll('[data-transfer]').forEach(b=>b.onclick=()=>{const old=record(t).assessment||{};save(t,{...old,transfer:{...old.transfer,value:tr.options[+b.dataset.transfer],checked:false}});renderReview();});
  $('#checkTransfer').onclick=()=>{const old=record(t).assessment||{},v=old.transfer?.value;if(!v){$('#transferFeedback').textContent='Choose an answer first.';return;}const first=old.transfer?.firstCorrect;save(t,{...old,transfer:{...old.transfer,checked:true,firstCorrect:first===undefined?match(v,tr):first}});renderReview();};
 }
}
document.addEventListener('click',e=>{if(e.target.closest('#checkAnswers')){const t=current(),r=record(t),a=r.assessment||{};if(!open(t)&&!a.first){const values=t.rows.map((_,i)=>String(r.values?.[i]||''));save(t,{...a,first:{values,correct:t.rows.map((row,i)=>match(values[i],row)),supportUsed:!!a.supportUsed,at:Date.now()}});}queueMicrotask(renderReview);}},true);
document.addEventListener('toggle',e=>{const el=e.target;if(!(el instanceof HTMLDetailsElement)||!el.isConnected||!el.open)return;const t=current(),a=record(t).assessment||{};if(!open(t)&&!a.first&&(el.id==='hintPanel'||el.closest('.transcript'))){save(t,{...a,supportUsed:true});}},true);
new MutationObserver(()=>renderReview()).observe($('#taskContent'),{childList:true});
new MutationObserver(()=>{if(!$('#finale').hidden)renderReport();}).observe($('#finale'),{attributes:true,attributeFilter:['hidden']});
new MutationObserver(()=>{if(!$('#finale').hidden)renderReport();}).observe($('#outcomes'),{childList:true});
root.addEventListener('beforeprint',()=>{let el=$('#printedProgress');if(!el){el=document.createElement('article');el.id='printedProgress';$('#printSheet').append(el);}el.innerHTML=reportHTML();});
root.ProgressCheck={summary,renderReview};
})(window);
