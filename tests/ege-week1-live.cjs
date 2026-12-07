/* Production guest smoke. Real published JS/auth; no mocks, accounts or cloud writes.
 * Run only after deployment:
 *   EGE_LIVE_CONFIRM=deployed PLAYWRIGHT_MODULE=/absolute/path/to/playwright node tests/ege-week1-live.cjs
 */
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
assert.equal(process.env.EGE_LIVE_CONFIRM,'deployed','Wait for deployment, then set EGE_LIVE_CONFIRM=deployed.');
const origin='https://english-with-asya.com';
const course=origin+'/ege-kordik/';
const marker='GUEST_SMOKE_INPUT_NO_CLOUD_WRITE';
const forbidden=new Set(['answer','answers','accepted','explanation','explanations','model','models','audioTranscript','script','guideMarkdown']);
function scan(value,path=''){
 if(Array.isArray(value))return value.forEach((v,i)=>scan(v,path+'/'+i));
 if(value&&typeof value==='object')for(const[k,v]of Object.entries(value)){
  assert(!forbidden.has(k),'Public private-material field: '+path+'/'+k);scan(v,path+'/'+k);
 }
}
function promptStrings(b){
 return [b.title,b.instructions,b.source||'Дополнение преподавателя',b.text,...(b.prompts||[]),
  ...(b.fields||[]).flatMap(f=>[f.label,...(f.options||[])]),
  ...(b.glossary||[]).flatMap(g=>[g.en,g.ru]),...(b.checklist||[])].filter(Boolean);
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 const context=await browser.newContext({viewport:{width:1440,height:1000},serviceWorkers:'block'});
 context.setDefaultTimeout(20000);
 const privateRequests=[],blockedMutations=[],errors=[],consoleErrors=[];
 // This guard preserves real GET/HEAD responses and only prevents accidental writes.
 await context.route('**/*',route=>{
  const r=route.request();
  if(!['GET','HEAD','OPTIONS'].includes(r.method())){
   blockedMutations.push(r.method()+' '+r.url());return route.abort('blockedbyclient');
  }
  return route.continue();
 });
 context.on('request',r=>{
  if(/\/rest\/v1\/(?:course_teacher_materials|rpc\/coursework_grade_private)(?:[/?]|$)/.test(r.url()))privateRequests.push(r.url());
 });
 const observe=page=>{
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text());});
 };
 context.on('page',observe);
 const page=await context.newPage();
 async function get(relative){const r=await context.request.get(new URL(relative,course).href);assert.equal(r.status(),200,relative);return r;}
 async function close(){await page.locator('#exercise .cf-head>button').click();await page.locator('#exercise').waitFor({state:'hidden'});}
 async function open(session,block){
  await page.locator('[data-session-kind="'+session.kind+'"]').click();await page.locator('[data-session-open="'+session.id+'"]').click();
  await page.locator('[data-focus-open="'+block.id+'"]').click();
  await page.locator('#exercise[open]').waitFor();
 }
 async function cleanPrint(trigger,blocks,intro){
  const pending=page.waitForEvent('popup');await trigger.click();const print=await pending;await print.waitForLoadState();
  const text=await print.locator('body').textContent();
  assert(!text.includes(marker),'Typed answer leaked into print');
  assert(!text.includes('Только преподавателю'),'Teacher material leaked into print');
  assert.equal(await print.locator('input,textarea,.teacher-key,#teacherKeys').count(),0);
  assert.equal(await print.locator('section').count(),blocks.length);
  assert(await print.locator('.line').count()>0,'No writing space');
  for(const b of blocks)for(const value of promptStrings(b))assert(text.includes(value),'Missing print prompt for '+b.id);
  if(intro)assert(text.includes(intro),'Missing session conditions');
  assert.equal(await print.evaluate(()=>window.opener),null);
  await print.close();
 }
 try{
  const data=await(await get('assets/week1.json')).json();scan(data);assert.equal(data.sessions.length,10);
  const all=data.sessions.flatMap(s=>s.blocks.map(b=>({session:s,block:b})));
  assert.equal(all.length,55);assert.equal(new Set(all.map(x=>x.block.id)).size,55);
  for(const file of ['assets/content.json','../homework-catalog-ege-kordik.json'])scan(await(await get(file)).json());
  for(const file of ['teacher.pdf','first-four-lessons-by-books.pdf','first-four-lessons-by-books.md','teacher-week1.pdf']){
   const r=await context.request.get(course+'downloads/'+file);assert.equal(r.status(),404,'Public teacher file: '+file);
  }
  const pdf=await get('downloads/week1-student.pdf');assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
  const response=await page.goto(course+'week1.html');assert.equal(response.status(),200);
  await page.locator('#sessionLibrary').waitFor();await page.locator('#saveStatus').filter({hasText:'Гость'}).waitFor();
  assert.equal(await page.evaluate(()=>SM.presentationSession()),null,'Test must remain an unauthenticated guest');
  assert.equal(await page.evaluate(()=>typeof supabase.createClient),'function','Real auth SDK not loaded');
  assert.equal(await page.locator('[data-session-open]').count(),10);
  for(const id of ['teacherToggle','teacherDownload','teacherPanel'])assert(await page.locator('#'+id).isHidden(),id);
  // Open every real block, without submitting any answer or starting a recording.
  for(const s of data.sessions){
   await page.locator('[data-session-kind="'+s.kind+'"]').click();await page.locator('[data-session-open="'+s.id+'"]').click();assert.equal(await page.locator('[data-focus-open]').count(),s.blocks.length);
   for(const b of s.blocks){
    await page.locator('[data-focus-open="'+b.id+'"]').click();await page.locator('#exercise[open]').waitFor();
    assert((await page.locator('#exercise').innerText()).includes(b.title),'Block not rendered: '+b.id);
    assert.equal(await page.locator('[data-answer]').count(),b.fields?.length||0,b.id+' fields');
    assert(await page.locator('#teacherKeys').isHidden(),b.id+' private key');await close();
   }
  }
  const input=all.find(x=>x.block.type==='form'&&!x.block.diagnostic&&x.block.fields?.[0]&&!x.block.fields[0].options);
  await open(input.session,input.block);await page.locator('[data-answer]').first().fill(marker);
  await page.locator('#finish').click();await page.reload();await page.locator('#exercise[open]').waitFor();
  assert.equal(await page.locator('[data-answer]').first().inputValue(),marker,'Guest text draft not restored');
  await page.locator('#check').click();await page.locator('#feedback').filter({hasText:'войдите'}).waitFor();
  assert.equal(await page.locator('.field-result.correct,.field-result.incorrect').count(),0,'Guest received grading');
  await cleanPrint(page.locator('#printBlock'),[input.block]);await close();
  await cleanPrint(page.locator('#printSession'),input.session.blocks,input.session.intro);
  const choice=all.find(x=>x.block.audio&&x.block.fields?.[0]?.options);
  await open(choice.session,choice.block);
  const chosen=choice.block.fields[0].options[0];await page.locator('.choice-buttons').first().getByRole('button',{name:chosen,exact:true}).click();
  await page.locator('#finish').click();await page.reload();await page.locator('#exercise[open]').waitFor();
  assert.equal(await page.locator('[data-answer]').first().inputValue(),chosen,'Guest choice not restored');
  assert.equal(await page.locator('.choice-buttons').first().getByRole('button',{name:chosen,exact:true}).getAttribute('aria-pressed'),'true');
  const audio=page.locator('#exerciseAudio audio');await audio.evaluate(a=>{a.muted=true;a.volume=0;});
  await page.waitForFunction(()=>Number.isFinite(document.querySelector('#exerciseAudio audio')?.duration));
  const seconds=await audio.evaluate(a=>a.duration);assert(seconds>91&&seconds<93,'Unexpected original audio duration');
  await page.locator('#exerciseAudio .cf-repeat').click();await page.waitForFunction(()=>document.querySelector('#exerciseAudio audio').currentTime>.1);await audio.evaluate(a=>a.pause());
  for(const width of [320,390,1440]){
   await page.setViewportSize({width,height:1000});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Page overflow '+width);
   assert(await page.locator('#exercise').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'Exercise overflow '+width);
  }
  assert(await page.locator('#teacherToggle').isHidden());assert(await page.locator('#teacherKeys').isHidden());
  assert.equal(await page.evaluate(()=>SM.presentationSession()),null);
  assert.deepEqual(privateRequests,[],'Guest requested private material/grader');
  assert.deepEqual(blockedMutations,[],'Guest attempted a cloud write');
  assert.deepEqual(errors,[],'Page errors');assert.deepEqual(consoleErrors,[],'Console errors');
  console.log(JSON.stringify({url:course+'week1.html',realAuth:true,guest:true,sessions:10,blocks:55,publicKeys:false,publicTeacherFiles:404,guestTextAndChoicePersist:true,originalAudioSeconds:seconds,cleanBlockAndSessionPrint:true,privateRequests:0,cloudWrites:0,viewports:[320,390,1440],errors,consoleErrors}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
