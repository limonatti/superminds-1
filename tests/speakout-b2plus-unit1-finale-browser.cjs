const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const Q=require('../quests/speakout-b2plus-unit1-finale/quest.js'),base=process.env.QUEST_BASE||'http://127.0.0.1:8766/',out=process.env.QUEST_QA_DIR||'tmp/qa/connection-commons';fs.mkdirSync(out,{recursive:true});

(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
if(!process.env.QUEST_LIVE){await ctx.route('**/sm-auth.js?*',r=>r.fulfill({contentType:'text/javascript',body:'window.SM={presentationSession:async()=>null,getUser:async()=>null,watchPresentationAuth:()=>()=>{}};'}));await ctx.route('**/npm/@supabase/**',r=>r.fulfill({body:''}));}
await ctx.addInitScript(()=>document.addEventListener('loadedmetadata',e=>{if(e.target instanceof HTMLMediaElement){e.target.muted=true;e.target.volume=0;}},true));
const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));try{
await page.goto(base+'quests/speakout-b2plus-unit1-finale/',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>document.querySelector('#saveStatus')?.textContent.includes('Guest'),{},{timeout:60000});await page.locator('#startQuest').click();
await page.locator('[data-slot="0"]').focus();await page.keyboard.press('Enter');await page.locator('[data-token="2"]').focus();await page.keyboard.press('Space');assert.equal(await page.locator('[data-slot="0"]').textContent(),Q.tasks[0].bank[2].value);await page.locator('#clearAnswer').click();
let closed=0,layouts=0;
for(const [n,t] of Q.tasks.entries()){
 await page.locator('#taskPicker').selectOption(String(n));
 for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),t.id+' overflow '+width);assert(!/[А-Яа-яЁё]/.test(await page.locator('#workbench').innerText()));layouts++;}
 if(t.image)assert.equal(await page.locator('.picture-labels span').count(),t.imagePanels===false?0:4);
 if(t.type==='sequence'){
  await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),0);
  await page.locator('[data-sequence-add="0:0"]').click();await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),0);await page.locator('#clearAnswer').click();
  const orders=[[2,3,0,1],[1,2,0],[2,1,0],[1,2,0]];
  for(const [i,order]of orders.entries())for(const j of order){const card=page.locator(`[data-sequence-add="${i}:${j}"]`);if(i===0&&j===2){await card.focus();await page.keyboard.press('Space');}else await card.click();}
  await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),4);assert.equal(await page.locator('[data-sequence-add]:not([disabled])').count(),0);
  await page.reload({waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-sequence-remove="3:2"]');assert.equal(await page.locator('[data-result="correct"]').count(),4);
  await page.locator('#clearAnswer').click();assert.equal(await page.locator('[data-sequence-remove]').count(),0);await page.locator('#clearAnswer').click();assert.equal(await page.locator('[data-sequence-remove]').count(),13);assert.equal(await page.locator('[data-result="correct"]').count(),4);
  await page.locator('[data-sequence-remove="0:1"]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('[data-sequence-remove^="0:"]').count(),3);await page.locator('[data-sequence-add="0:3"]').click();await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),3);
  await page.locator('#clearAnswer').click();assert.equal(await page.locator('[data-sequence-remove]').count(),0);
  for(const [i,order]of orders.entries())for(const j of order)await page.locator(`[data-sequence-add="${i}:${j}"]`).click();await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),4);closed+=4;
 }else if(t.rows[0].accepted){await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),0);
  const first=t.rows[0],wrong=t.type==='choice'?first.options.findIndex(o=>!first.accepted.includes(o.value)):t.bank.findIndex(o=>!first.accepted.includes(o.value));
  if(t.type==='choice')await page.locator(`[data-choice="0:${wrong}"]`).click();else{await page.locator('[data-slot="0"]').click();await page.locator(`[data-token="${wrong}"]`).click();}await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),0,t.id+' wrong answer accepted');
  for(const [i,row] of t.rows.entries()){if(t.type==='choice'){const j=row.options.findIndex(o=>row.accepted.includes(o.value));await page.locator(`[data-choice="${i}:${j}"]`).click();}else{await page.locator(`[data-slot="${i}"]`).click();const j=t.bank.findIndex(o=>row.accepted.includes(o.value));await page.locator(`[data-token="${j}"]`).click();}}
  await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),t.rows.length,t.id);closed+=t.rows.length;
  if(t.type==='reading'){await page.locator('[data-written="0"]').fill('  LIN  ');await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),t.rows.length);await page.reload({waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>document.querySelector('[data-written="0"]')?.value==='  LIN  ');}
 }else if(t.type==='dialogue'){
  await page.locator('[data-written="0"]').fill('Excuse me! What do you do at the moment?');await page.reload({waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>document.querySelector('[data-written="0"]')?.value.includes('Excuse me!'));
  await page.locator('[name="dialogueMode"][value="spoken"]').check();for(const box of await page.locator('[data-criterion]').all())await box.check();await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('not an automatic grade'));
 }else{
  const [advert,forum]=t.modelAnswer.split('\n\nFOOD POST:\n');
  await page.locator('[data-written="0"]').fill(advert);for(const box of await page.locator('[data-criterion]').all())await box.check();await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('Complete each writing draft'));
  await page.locator('[data-written="1"]').fill('A short gadget idea.');await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('Draft 2 is saved'));
  await page.locator('[data-written="1"]').fill(forum);await page.locator('[data-written="0"]').fill('A short advert.');await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('Draft 1 is saved'));
  assert(!await page.evaluate(id=>QuestPlayer.getStore().records['quest:speakout-b2plus-unit1-finale:'+id]?.reviewed,t.id));
  await page.locator('[data-written="0"]').fill(advert);await page.reload({waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>document.querySelector('[data-written="1"]')?.value.includes('creamy tomato soup'));assert.equal(await page.locator('[data-written="0"]').inputValue(),advert);assert.equal(await page.locator('[data-written="1"]').inputValue(),forum);await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('not an automatic grade'));assert((await page.locator('#wordCount').innerText()).includes('Draft 2:'));



 }
 if(t.rows[0].accepted)assert((await page.locator('#result-0').innerText()).includes(t.rows[0].explanation));
 if(n%2){await page.locator('#codeLetter').fill(Q.stations[Math.floor(n/2)].letter);await page.locator('#checkLetter').click();assert((await page.locator('#letterFeedback').innerText()).includes('collected'));}
}
assert.equal(closed,55);await page.evaluate(()=>QuestPlayer.showFinal());await page.locator('#password').fill('BELONG');await page.locator('#unlockForm button').click();assert((await page.locator('#lockFeedback').innerText()).includes('ready for discussion'));assert.equal(await page.locator('[data-outcome]').count(),8);
const audio=[];
for(const n of [3,9]){await page.evaluate(n=>QuestPlayer.go(n),n);await page.locator('summary',{hasText:'Read the transcript'}).click();await page.locator('#courseAudio').evaluate(a=>{a.muted=true;a.volume=0;a.preload='metadata';a.load();});await page.waitForFunction(()=>document.querySelector('#courseAudio').readyState>=1,{},{timeout:60000});const track=await page.locator('#courseAudio').evaluate(a=>({source:a.getAttribute('src'),muted:a.muted,volume:a.volume,duration:a.duration}));assert(track.muted&&track.volume===0&&track.duration>1);await page.locator('#repeatAudio').click();await page.waitForFunction(()=>document.querySelector('#courseAudio').currentTime>0);await page.locator('#courseAudio').evaluate(a=>a.pause());audio.push(track);}
await page.evaluate(()=>{window.print=()=>{window.__printAsked=true;};});await page.locator('#printAnswers').click();assert(await page.evaluate(()=>window.__printAsked));await page.emulateMedia({media:'print'});assert(await page.locator('#printSheet').isVisible());assert.equal(await page.locator('#printSheet article').count(),13);await page.pdf({path:path.join(out,'answers-print.pdf'),format:'A4',printBackground:true});await page.emulateMedia({media:'screen'});
await page.evaluate(()=>QuestPlayer.go(0));await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.picture-clues img')?.naturalWidth>0);await page.screenshot({path:path.join(out,'mobile.png'),fullPage:true});
const pdf=await ctx.request.get(base+'quests/speakout-b2plus-unit1-finale/speakout-b2plus-unit1-finale.pdf',{timeout:120000});assert.equal(pdf.status(),200);const bytes=await pdf.body();assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
assert.equal(await page.evaluate(()=>QuestPlayer.getStore().course),'speakout-b2plus');
await page.goto(base+'speakout-b2plus-active-teach/index.html?book=sb&unit=1&page=18',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('[data-cf-home-page="18"] [data-quest="speakout-b2plus-unit1-finale"]');assert(await page.getByRole('link',{name:'Start The Connection Commons',exact:true}).isVisible());assert.equal(await page.getByRole('link',{name:'Start The Future Academy',exact:true}).count(),0);
await page.locator('#bWB').click();assert.equal(await page.locator('.course-quest-entry').count(),0);await page.goto(base+'speakout-b2plus-active-teach/index.html?book=sb&unit=2&page=20',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForSelector('.cf-home-intro');assert.equal(await page.getByRole('link',{name:'Start The Connection Commons',exact:true}).count(),0);
assert.deepEqual(errors,[]);const report={layouts,closedAnswers:closed,blankWrongCorrect:true,keyboard:true,speakingAndTwoDraftsReload:true,bothWritingRangesChecked:true,sequenceKeyboardReloadRemoveReorderClearUndo:true,pictureLabels:true,checkedAnswerExplanations:true,honestOpenReview:true,english:true,print:true,outcomes:8,audio,pdfBytes:bytes.length,pdfSHA256:require('crypto').createHash('sha256').update(bytes).digest('hex'),placement:'after SB page 18 and at the top of Speakout B2+ Unit 1',errors};fs.writeFileSync(path.join(out,'browser-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
