/* Deterministic regression tests: synthetic students, keys and delayed RPCs only. */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EGE_BASE||'http://127.0.0.1:8814/';
const ids={session:'fixture-session',form:'w1-fixture-form',next:'w1-fixture-next',speak:'w1-fixture-speak',field:'fixture-field',nextField:'fixture-next-field'};
const publicData={title:'Race fixtures',books:[],sessions:[{id:ids.session,title:'Synthetic regression session',kind:'lesson',day:'Test',duration:60,blocks:[
 {id:ids.form,title:'First input',type:'form',minutes:20,instructions:'Enter a test response.',fields:[{id:ids.field,label:'First synthetic response'}]},
 {id:ids.next,title:'Next input',type:'form',minutes:20,instructions:'Enter another test response.',fields:[{id:ids.nextField,label:'Second synthetic response'}]},
 {id:ids.speak,title:'Voice review',type:'speak',minutes:20,instructions:'Review a synthetic recording.',prompts:['Synthetic speaking prompt']}
]}]};
const privateData={guideMarkdown:'Synthetic teacher guide',blocks:{[ids.form]:{answers:{[ids.field]:['alpha']},explanations:{[ids.field]:'Synthetic explanation'}},[ids.next]:{answers:{[ids.nextField]:['gamma']}}}};
const row=(state,extra={})=>({state,values:Object.values(state.answers||{}),updatedAt:1,...extra});
const own={
 [ids.form]:row({answers:{[ids.field]:'TEACHER_DEMO_RESPONSE'}}),
 [ids.speak]:row({text:'TEACHER_DEMO_NOTE'},{recording:{url:'chat-recordings:fixture/teacher/demo.webm',seconds:33}})
};
const students=[
 {student_id:'empty-student',name:'Empty fixture',data:{}},
 ...['a','b'].map((id,i)=>({student_id:'student-'+id,name:'Fixture '+id.toUpperCase(),data:{__coursework:{'ege-kordik':{[ids.speak]:row({text:'VOICE_NOTE_'+id.toUpperCase()},{recording:{url:'chat-recordings:fixture/student-'+id+'/voice.webm',seconds:11*(i+1)}})}}}}))
];
const clone=x=>JSON.parse(JSON.stringify(x));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:''}));
 await context.route('**/ege-kordik/assets/week1.json*',r=>r.fulfill({contentType:'application/json',body:JSON.stringify(publicData)}));
 await context.route('**/fixture-*.wav',r=>{
  const wav=Buffer.alloc(44);wav.write('RIFF',0);wav.writeUInt32LE(36,4);wav.write('WAVEfmt ',8);wav.writeUInt32LE(16,16);wav.writeUInt16LE(1,20);wav.writeUInt16LE(1,22);wav.writeUInt32LE(8000,24);wav.writeUInt32LE(16000,28);wav.writeUInt16LE(2,32);wav.writeUInt16LE(16,34);wav.write('data',36);
  return r.fulfill({contentType:'audio/wav',body:wav});
 });
 await context.route('**/sm-auth.js*',r=>r.fulfill({contentType:'application/javascript',body:`
 window.__cloud=${JSON.stringify(own)};window.__grades=[];window.__voices=[];
 const copy=x=>JSON.parse(JSON.stringify(x)),user={id:'teacher-fixture'};
 window.SM={presentationSession:async()=>user,watchPresentationAuth:()=>()=>{},myProfile:async()=>({role:'teacher'}),
 loadCourseWork:async()=>({ok:true,answers:copy(window.__cloud)}),saveCourseWork:async(c,a)=>{window.__cloud={...window.__cloud,...copy(a)};return {ok:true,answers:copy(window.__cloud)}},
 teacherCourseMaterial:async()=>({ok:true,data:${JSON.stringify(privateData)}}),myStudents:async()=>${JSON.stringify(students)},
 gradePrivateCourse:(resource,id,answers)=>new Promise(resolve=>window.__grades.push({id,answers:copy(answers),resolve})),
 recordingUrl:value=>new Promise(resolve=>window.__voices.push({value,resolve}))};
 `}));
 async function close(){await page.locator('#exercise .cf-head>button').click();await page.locator('#exercise').waitFor({state:'hidden'});}
 async function open(id){await page.locator('[data-focus-open="'+id+'"]').click();await page.locator('#exercise[open]').waitFor();}
 async function gradeStart(){const before=await page.evaluate(()=>window.__grades.length);await page.locator('#check').click();await page.waitForFunction(n=>window.__grades.length>n,before);return before;}
 async function resolveGrade(index){await page.evaluate(index=>{const q=window.__grades[index];q.resolve({ok:true,results:Object.fromEntries(Object.keys(q.answers).map(k=>[k,'correct']))})},index);}
 async function settle(){await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
 async function cache(id){return page.evaluate(id=>{const key=Object.keys(localStorage).find(k=>k==='coursework-v2:ege-kordik:teacher-fixture');return JSON.parse(localStorage.getItem(key)||'{}').records?.[id]},id);}
 try{
  await page.goto(base+'ege-kordik/week1.html?'+new URLSearchParams({session:ids.session,task:ids.form}));
  await page.locator('#exercise[open]').waitFor();assert.equal(await page.locator('[data-answer]').first().inputValue(),'TEACHER_DEMO_RESPONSE');
  await close();await page.locator('#teacherToggle').click();await page.waitForFunction(()=>document.querySelector('#studentSelect').options.length===4);
  // 1. An empty student's namespace must never fall back to the teacher's drafts.
  await page.locator('#studentSelect').selectOption('empty-student');await open(ids.form);
  assert.equal(await page.locator('[data-answer]').first().inputValue(),'');assert(await page.locator('[data-answer]').first().isDisabled());assert(!(await page.locator('#responses').innerText()).includes('TEACHER_DEMO_RESPONSE'));
  await close();const beforeVoices=await page.evaluate(()=>window.__voices.length);await open(ids.speak);assert.equal(await page.locator('#freeText').inputValue(),'');assert(await page.locator('#voicePlayer').isHidden());assert.equal(await page.evaluate(()=>window.__voices.length),beforeVoices);
  await close();await page.locator('#studentSelect').selectOption('');await open(ids.form);assert.equal(await page.locator('[data-answer]').first().inputValue(),'TEACHER_DEMO_RESPONSE');
  // 2. The async grade belongs to the submitted answer, not a subsequent edit.
  const field=page.locator('[data-answer]').first();await field.fill('alpha');let pending=await gradeStart();await field.fill('beta');await resolveGrade(pending);await settle();
  assert.equal(await page.locator('.field-result.correct').count(),0);assert.deepEqual((await cache(ids.form)).grades,{});assert(await page.locator('#check').isEnabled());
  await page.locator('#finish').click();assert.equal((await cache(ids.form)).state.answers[ids.field],'beta');assert.deepEqual((await cache(ids.form)).results,['review']);
  // Also invalidate a completed correct grade when the answer changes afterward.
  await field.fill('alpha');pending=await gradeStart();await resolveGrade(pending);await page.locator('.field-result.correct').waitFor();await field.fill('beta');await page.locator('#finish').click();assert.deepEqual((await cache(ids.form)).grades,{});assert.deepEqual((await cache(ids.form)).results,['review']);
  // 3. Navigation while awaiting the old grade must leave the new check enabled.
  await field.fill('alpha');pending=await gradeStart();assert(await page.locator('#check').isDisabled());await page.locator('.cf-task-nav button[aria-label="Следующее задание"]').click();await page.locator('[data-answer="'+ids.nextField+'"]').waitFor();assert(await page.locator('#check').isEnabled());
  await resolveGrade(pending);await settle();assert(await page.locator('#check').isEnabled());assert.equal(await page.locator('.field-result.correct').count(),0);
  await page.locator('[data-answer]').first().fill('gamma');pending=await gradeStart();await resolveGrade(pending);await page.locator('.field-result.correct').waitFor();
  // 4. A slow URL for A must not replace B's recording in the same exercise.
  await close();await page.locator('#studentSelect').selectOption('student-a');const voiceAIndex=await page.evaluate(()=>window.__voices.length);await open(ids.speak);await page.waitForFunction(n=>window.__voices.length>n,voiceAIndex);
  assert.equal(await page.locator('#freeText').inputValue(),'VOICE_NOTE_A');await close();await page.locator('#studentSelect').selectOption('student-b');const voiceBIndex=await page.evaluate(()=>window.__voices.length);await open(ids.speak);await page.waitForFunction(n=>window.__voices.length>n,voiceBIndex);
  assert.equal(await page.locator('#freeText').inputValue(),'VOICE_NOTE_B');
  await page.evaluate(({i,url})=>window.__voices[i].resolve(url),{i:voiceBIndex,url:base+'fixture-b.wav'});await page.waitForFunction(()=>document.querySelector('#voicePlayer').src.endsWith('fixture-b.wav'));
  await page.evaluate(({i,url})=>window.__voices[i].resolve(url),{i:voiceAIndex,url:base+'fixture-a.wav'});await settle();assert((await page.locator('#voicePlayer').getAttribute('src')).endsWith('fixture-b.wav'));assert.match(await page.locator('#recordStatus').innerText(),/22 сек/);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({emptyStudentIsolated:true,staleGradeIgnored:true,editedGradeCleared:true,navigationCheckEnabled:true,lateVoiceIsolated:true,syntheticDataOnly:true,errors}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
