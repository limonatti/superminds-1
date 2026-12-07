const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EGE_BASE||'http://127.0.0.1:8787/';
const data=JSON.parse(fs.readFileSync('ege-kordik/assets/content.json'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.route('**/sm-auth.js*',r=>r.fulfill({contentType:'application/javascript',body:'window.SM={presentationSession:async()=>null,watchPresentationAuth:()=>()=>{}};'}));
 await context.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:''}));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(base+'ege-kordik/route.html');await page.locator('#weekSelect option').last().waitFor({state:'attached'});
  assert.equal(await page.locator('#weekSelect option').count(),25);
  for(let i=0;i<25;i++){await page.locator('#weekSelect').selectOption(String(i));assert.equal(await page.locator('.session').count(),3);assert.equal(await page.locator('.homework li').count(),5);assert.match(await page.locator('.week-date').textContent(),new RegExp('Неделя '+(i+1)+' ·'));}
  assert(await page.locator('#nextWeek').isDisabled());await page.locator('#previousWeek').click();assert.match(page.url(),/week=24/);
  await page.locator('#bookSearch').fill('Gateway');assert.equal(await page.locator('.book-row').count(),3);
  await page.locator('#bookFilter').selectOption('available');assert.equal(await page.locator('.book-row').count(),2);
  await page.locator('#bookSearch').fill('');await page.locator('#bookFilter').selectOption('all');assert.equal(await page.locator('.book-row').count(),46);
  for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'route overflow '+width);await page.screenshot({path:'/private/tmp/kordik-book-audit/route-'+width+'.png',fullPage:false});}
  await page.goto(base+'ege-kordik/index.html?module=book-lesson-1&ex=book-lesson-1-5');await page.locator('#bookAudio').waitFor();
  await page.locator('#bookAudio').evaluate(a=>{a.muted=true;a.volume=0;});
  await page.waitForFunction(()=>Number.isFinite(document.querySelector('#bookAudio').duration));
  const duration=await page.locator('#bookAudio').evaluate(a=>a.duration);assert(duration>20);
  assert.equal(await page.locator('[data-quiz-index][aria-pressed="true"]').count(),0);
  await page.locator('[data-quiz-index="0"][data-quiz-value="a teenager"]').click();await page.locator('#check').click();assert.match(await page.locator('#feedback').textContent(),/сохранены/);assert.equal(await page.locator('.teacher-script,.quiz-row .feedback').count(),0);
  await page.locator('[data-quiz-index="0"][data-quiz-value="a child"]').click();await page.locator('#check').click();await page.reload();await page.locator('#bookAudio').waitFor();
  assert.equal(await page.locator('[data-quiz-index="0"][data-quiz-value="a child"]').getAttribute('aria-pressed'),'true');
  await page.locator('#bookAudio').evaluate(a=>{a.muted=true;a.volume=0;});
  assert(await page.locator('#bookAudio').evaluate(a=>a.muted&&a.volume===0));
  await page.locator('#repeatBookAudio').click();await page.waitForFunction(()=>document.querySelector('#bookAudio').currentTime>0);await page.locator('#bookAudio').evaluate(a=>a.pause());
  await page.goto(base+'ege-kordik/index.html?module=book-lesson-2&ex=book-lesson-2-14');await page.locator('.visual').waitFor();assert(await page.locator('.visual').evaluate(i=>i.complete&&i.naturalWidth>0));
  await page.screenshot({path:'/private/tmp/kordik-book-audit/book-family-desktop.png',fullPage:false});
  await page.goto(base+'ege-kordik/index.html?module=book-lesson-2&ex=book-lesson-2-15');await page.locator('[data-quiz-index="2"]').first().waitFor();
  await page.locator('[data-quiz-index="2"][data-quiz-value="mother-in-law"]').focus();await page.keyboard.press('Enter');await page.locator('#check').click();assert.match(await page.locator('#feedback').textContent(),/сохранены/);assert.equal(await page.locator('.quiz-row .feedback').count(),0);
  for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'book overflow '+width);}
  for(const n of ['route-by-books-to-may']){const r=await context.request.get(base+'ege-kordik/downloads/'+n+'.pdf');assert(r.ok());assert.equal((await r.body()).subarray(0,4).toString(),'%PDF');}
  for(const n of ['teacher.pdf','first-four-lessons-by-books.pdf','first-four-lessons-by-books.md'])assert.equal((await context.request.get(base+'ege-kordik/downloads/'+n)).status(),404);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({weeks:25,homework:125,books:46,audioSeconds:duration,audioCheck:'muted',savedChoice:true,keyboard:true,errors}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
