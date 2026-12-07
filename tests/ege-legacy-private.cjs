const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EGE_BASE||'http://127.0.0.1:8814/';
const data=JSON.parse(fs.readFileSync('ege-kordik/assets/content.json'));
const denied=new Set(['answer','answers','explanation','explanations','model','models','audioTranscript','script','teacherNotes']);
function audit(value,path='content'){
 if(Array.isArray(value))value.forEach((x,i)=>audit(x,path+'['+i+']'));
 else if(value&&typeof value==='object')for(const[k,v]of Object.entries(value)){assert(!denied.has(k),path+'.'+k);audit(v,path+'.'+k)}
}
audit(data);
for(const a of data.modules.flatMap(m=>m.activities))if(a.type==='match'){assert(!a.pairs);assert(a.items.every(x=>x.options?.length));}
for(const n of ['teacher.pdf','first-four-lessons-by-books.pdf','first-four-lessons-by-books.md'])assert(!fs.existsSync('ege-kordik/downloads/'+n));
const marker='PRIVATE_TEACHER_ONLY_CANARY';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 const context=await browser.newContext({viewport:{width:1100,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await context.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:''}));
 await context.route('**/sm-auth.js*',r=>r.fulfill({contentType:'application/javascript',body:`
 const u=localStorage.getItem('testAccount')==='teacher'?{id:'teacher-fixture'}:null;
 window.authObservers=[];
 window.SM={presentationSession:async()=>u,watchPresentationAuth:f=>{authObservers.push(f);return()=>{}},
 loadCourseWork:async()=>({ok:true,answers:{}}),saveCourseWork:async(c,a)=>({ok:true,answers:a}),
 teacherCourseMaterial:async()=>u?({ok:true,data:{modules:{'topic-home':{activities:{'topic-home-3':{id:'topic-home-3',type:'choice',prompt:'Teacher fixture question',options:['first','second'],answer:'first',explanation:'${marker}'}}}},downloads:{'teacher.pdf':{mime:'application/pdf',base64:btoa('%PDF-fixture')}}}}):({ok:false,data:null})};`}));
 try{
  const url=base+'ege-kordik/index.html?module=topic-home&ex=topic-home-3';
  await page.goto(url);await page.locator('[data-choice]').first().waitFor();
  assert(await page.locator('#teacherMode').isHidden());
  await page.locator('[data-choice]').first().click();await page.locator('#check').click();
  assert.match(await page.locator('#feedback').textContent(),/сохранены/);
  assert(!(await page.content()).includes(marker));
  await page.locator('#materialsButton').click();assert(await page.locator('#teacherDownloads').isHidden());await page.locator('#closeMaterials').click();
  await page.evaluate(()=>localStorage.setItem('testAccount','teacher'));await page.reload();await page.locator('#teacherMode').waitFor();
  assert(!(await page.content()).includes(marker));
  await page.locator('#teacherMode').click();await page.locator('[data-choice="first"]').click();await page.locator('#check').click();
  assert((await page.locator('#activity').innerText()).includes(marker));
  await page.locator('#materialsButton').click();assert(await page.locator('#teacherDownloads').isVisible());
  const download=page.waitForEvent('download');await page.locator('[data-teacher-download="teacher.pdf"]').click();assert.equal((await download).suggestedFilename(),'teacher.pdf');await page.locator('#closeMaterials').click();
  await page.locator('#teacherMode').click();assert(!(await page.content()).includes(marker));
  const local=await page.evaluate(()=>JSON.stringify({...localStorage}));assert(!local.includes(marker),'private key persisted');
  await page.locator('#teacherMode').click();await page.locator('#check').click();
  await page.evaluate(()=>{localStorage.removeItem('testAccount');authObservers.forEach(f=>f(null))});
  await page.locator('[data-choice]').first().waitFor();await page.waitForFunction(()=>document.querySelector('#teacherMode')?.hidden===true);
  assert(!(await page.content()).includes(marker),'teacher content survived logout');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({publicContentNoKeys:true,teacherMode:true,privateDownload:true,signOut:true,noPrivateCache:true,errors}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
