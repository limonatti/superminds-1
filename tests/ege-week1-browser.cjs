/* Real content + shared player. Backend authorization is separately tested in SQL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EGE_BASE||'http://127.0.0.1:8814/';
const data=JSON.parse(fs.readFileSync('ege-kordik/assets/week1.json','utf8'));
const privateData=JSON.parse(fs.readFileSync(process.env.EGE_WEEK1_PRIVATE||'/private/tmp/ege-week1-private.json','utf8'));
const forbidden=new Set(['answer','answers','explanation','explanations','model','models','audioTranscript','guideMarkdown','accepted']);
function scan(v,p=''){if(Array.isArray(v))return v.forEach((x,i)=>scan(x,p+'.'+i));if(v&&typeof v==='object')for(const[k,x]of Object.entries(v)){assert(!forbidden.has(k),'public key '+p+'.'+k);scan(x,p+'.'+k)}}
scan(data);assert.equal(data.sessions.length,10);
const all=data.sessions.flatMap(s=>s.blocks.map(b=>({...b,session:s.id})));
assert.equal(new Set(all.map(b=>b.id)).size,all.length,'unique block IDs');
for(const s of data.sessions){assert.equal(s.blocks.reduce((n,b)=>n+Number(b.minutes),0),s.duration,s.id+' timing');assert(s.duration===60||s.duration===25||s.duration===27)}
for(const b of all)if(b.audio)assert(fs.existsSync(path.join('ege-kordik',b.audio)));
const form=all.find(b=>b.fields?.length&&!b.diagnostic&&Object.keys(privateData.blocks[b.id]?.answers||{}).length);
const diagnostic=all.find(b=>b.diagnostic&&b.fields?.length);
const listen=all.find(b=>b.audio&&b.fields?.some(f=>f.options));
const speak=all.find(b=>b.type==='speak');
const writing=all.find(b=>b.type==='write'&&b.fields?.length);
const pick=b=>new URLSearchParams({session:b.session,task:b.id}).toString();
const output=process.env.EGE_SCREENSHOTS||'/private/tmp/ege-week1-browser';fs.mkdirSync(output,{recursive:true});
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
async function context(role){
 const c=await browser.newContext({viewport:{width:1440,height:1000},permissions:['microphone']});
 await c.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:''}));
 await c.route('**/sm-auth.js*',r=>r.fulfill({contentType:'application/javascript',body:`
 window.__privateCalls=0;window.__gradeCalls=[];window.__role=${JSON.stringify(role)};window.__authWatch=[];
 const user={id:'00000000-0000-4000-8000-000000000001'};
 window.SM={presentationSession:async()=>window.__role==='guest'?null:user,watchPresentationAuth:fn=>{window.__authWatch.push(fn);return()=>{}},myProfile:async()=>({role:window.__role}),
 loadCourseWork:async()=>({ok:true,answers:JSON.parse(localStorage.getItem('fake-cloud')||'{}')}),saveCourseWork:async(c,a)=>{const all={...JSON.parse(localStorage.getItem('fake-cloud')||'{}'),...a};localStorage.setItem('fake-cloud',JSON.stringify(all));return {ok:true,answers:all}},
 teacherCourseMaterial:async()=>{window.__privateCalls++;return window.__role==='teacher'?{ok:true,data:${JSON.stringify(privateData)}}:{ok:false,data:null}},
 gradePrivateCourse:async(resource,id,answers)=>{window.__gradeCalls.push({id,answers});if(window.__role==='guest')return {ok:false,error:'Для проверки войдите в аккаунт'};return {ok:true,results:Object.fromEntries(Object.entries(answers).map(([k,v])=>[k,v==='wrong'?'incorrect':'correct'])),score:{correct:1,total:1}}},
 myStudents:async()=>[{student_id:'00000000-0000-4000-8000-000000000002',name:'Тестовая ученица',data:{__coursework:{'ege-kordik':{}}}}],myTeacher:async()=>({teacher_id:'00000000-0000-4000-8000-000000000003'}),recordingUpload:async()=>({ok:true,url:'chat-recordings:teacher/student/audio.webm'}),recordingUrl:async()=>''};
 `}));return c;
}
try{
 const c=await context('student'),page=await c.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'ege-kordik/week1.html');await page.locator('#sessionLibrary').waitFor();
 assert.equal(await page.locator('[data-session-open]').count(),10);assert.equal(await page.locator('#teacherToggle').isVisible(),false);assert.equal(await page.evaluate(()=>window.__privateCalls),0);
 assert(await page.locator('body').evaluate(e=>e.classList.contains('cf-course')));
 for(const s of data.sessions){await page.locator('[data-session-kind="'+s.kind+'"]').click();await page.locator('[data-session-open="'+s.id+'"]').click();assert.equal(await page.locator('[data-focus-open]').count(),s.blocks.length)}
 await page.goto(base+'ege-kordik/week1.html?'+pick(form));await page.locator('dialog[open].cf-dialog').waitFor();
 const first=page.locator('[data-answer]').first();await first.fill('wrong');await page.locator('#check').click();await page.waitForFunction(()=>window.__gradeCalls.length>0);await page.locator('.field-result.incorrect').waitFor();
 assert.equal(await page.locator('#teacherKeys').isVisible(),false);assert.equal(await page.locator('.answer-row:not(.cf-away)').count(),1);
 await first.fill('MY SAVED RESPONSE');await page.locator('#finish').click();await page.reload();await page.locator('dialog[open]').waitFor();assert.equal(await page.locator('[data-answer]').first().inputValue(),'MY SAVED RESPONSE');
 // A print window is generated from public conditions only, even after input.
 const pp=page.waitForEvent('popup');await page.locator('#printBlock').click();const print=await pp;await print.waitForLoadState();assert(!(await print.locator('body').textContent()).includes('MY SAVED RESPONSE'));assert.equal(await print.locator('input,textarea,.teacher-key').count(),0);await print.close();
 await page.goto(base+'ege-kordik/week1.html?'+pick(writing));await page.locator('dialog[open]').waitFor();assert.equal(await page.locator('textarea[data-answer]').count(),writing.fields.length);assert.equal(await page.locator('#freeText').count(),0);assert.equal(await page.locator('#check').isVisible(),false);await page.locator('textarea[data-answer]').first().fill('My family is small.');await page.locator('#wordCount').filter({hasText:'4 слов'}).waitFor();
 await page.locator('.cf-head>button').click();const sessionPrintPending=page.waitForEvent('popup');await page.locator('#printSession').click();const sessionPrint=await sessionPrintPending;await sessionPrint.waitForLoadState();const printed=await sessionPrint.locator('body').textContent();const printedSession=data.sessions.find(s=>s.id===writing.session);assert.equal(await sessionPrint.locator('section').count(),printedSession.blocks.length);assert(!printed.includes('My family is small.'));assert(printed.includes(printedSession.intro));for(const b of printedSession.blocks){assert(printed.includes(b.title));assert(printed.includes(b.source||'Дополнение преподавателя'));}await sessionPrint.pdf({path:path.join(output,'lesson1-print.pdf'),format:'A4',printBackground:true});await sessionPrint.screenshot({path:path.join(output,'print.png'),fullPage:true});await sessionPrint.close();
 await page.goto(base+'ege-kordik/week1.html?'+pick(diagnostic));await page.locator('dialog[open]').waitFor();assert.equal(await page.locator('#check').isVisible(),false);
 await page.goto(base+'ege-kordik/week1.html?'+pick(listen));await page.locator('#exerciseAudio audio').waitFor();await page.locator('#exerciseAudio audio').evaluate(a=>{a.muted=true;a.volume=0;});await page.waitForFunction(()=>Number.isFinite(document.querySelector('#exerciseAudio audio').duration));
 const seconds=await page.locator('#exerciseAudio audio').evaluate(a=>a.duration);assert(seconds>91&&seconds<93);await page.locator('#exerciseAudio .cf-repeat').click();await page.waitForFunction(()=>document.querySelector('#exerciseAudio audio').currentTime>0);await page.locator('#exerciseAudio audio').evaluate(a=>a.pause());
 for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow '+width);assert(await page.locator('#exercise').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'dialog overflow '+width);await page.screenshot({path:path.join(output,'task-'+width+'.png')});}
 await page.goto(base+'ege-kordik/week1.html?'+pick(speak));await page.locator('#recordStart').click();await page.locator('#recordStop').waitFor({state:'visible'});await page.waitForTimeout(350);await page.locator('#recordStop').click();await page.locator('#recordUpload').waitFor({state:'visible'});await page.locator('#recordUpload').click();await page.waitForFunction(()=>Object.values(JSON.parse(localStorage.getItem('fake-cloud')||'{}')).some(r=>r.recording?.url?.startsWith('chat-recordings:')));
 assert.deepEqual(errors,[]);await c.close();
 const t=await context('teacher'),tp=await t.newPage();await tp.goto(base+'ege-kordik/week1.html?'+pick(form));await tp.locator('#teacherToggle').waitFor({state:'visible'});assert.equal(await tp.locator('#teacherKeys').isVisible(),false);
 await tp.locator('.cf-head>button').click();await tp.locator('#teacherToggle').click();await tp.locator(`[data-focus-open="${form.id}"]`).click();await tp.locator('#teacherKeys').waitFor({state:'visible'});assert((await tp.locator('#teacherKeys').textContent()).includes('Только преподавателю'));
 const printPending=tp.waitForEvent('popup');await tp.locator('#printBlock').click();const teacherPrint=await printPending;await teacherPrint.waitForLoadState();assert(!(await teacherPrint.locator('body').textContent()).includes('Только преподавателю'));await teacherPrint.close();
 await tp.screenshot({path:path.join(output,'teacher.png')});
 await tp.evaluate(()=>{window.__role='student';window.__authWatch.forEach(fn=>fn({id:'00000000-0000-4000-8000-000000000004'}))});await tp.waitForLoadState();await tp.waitForTimeout(700);assert.equal(await tp.locator('.teacher-key:visible').count(),0);await t.close();
 console.log(JSON.stringify({sessions:data.sessions.length,blocks:all.length,publicKeyScan:true,sharedCourseFocus:true,autosave:true,printWithoutAnswers:true,fullLessonPrint:true,writingWordCount:true,audioSeconds:seconds,recordingSave:true,teacherGate:true,viewports:[320,390,820,1440]}));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
