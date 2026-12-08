const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.resolve(__dirname,'..'),base=process.env.QUEST_BASE||'http://127.0.0.1:8778/',live=!!process.env.QUEST_LIVE,out=process.env.QUEST_QA_DIR||'tmp/qa/authored-20261208';
fs.mkdirSync(out,{recursive:true});
const packages=JSON.parse(fs.readFileSync(path.join(root,'docs/authored-coverage/b1plus-new-packages.json'))).packages;
const norm=s=>s.toLowerCase().replace(/[.!?]+$/,'').replace(/\s+([?.!,])/g,'$1').replace(/\s+/g,' ').trim();
function order(tokens,answer){function walk(items,left){if(!left.length)return norm(items.map(i=>tokens[i]).join(' '))===norm(answer)?items:null;for(const i of left){const result=walk([...items,i],left.filter(j=>j!==i));if(result)return result;}return null;}return walk([],tokens.map((_,i)=>i));}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});const results=[];try{const ctx=await browser.newContext({viewport:{width:1440,height:1000}});
 if(!live){await ctx.route('**/sm-auth.js?*',r=>r.fulfill({contentType:'text/javascript',body:'window.SM={presentationSession:async()=>null,getUser:async()=>null,watchPresentationAuth:()=>()=>{}};'}));await ctx.route('**/npm/@supabase/**',r=>r.fulfill({body:''}));}
 await ctx.addInitScript(()=>document.addEventListener('loadedmetadata',e=>{if(e.target instanceof HTMLMediaElement){e.target.muted=true;e.target.volume=0;}},true));
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const pkg of packages){const Q=require(path.join(root,'quests',pkg.id,'quest.js')),report={id:pkg.id,closed:0,layouts:0,media:[]};
  await page.goto(base+'quests/'+pkg.id+'/',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>document.querySelector('#saveStatus')?.textContent.includes('Guest'),{},{timeout:60000});await page.locator('#startQuest').click();
  for(const [n,t]of Q.tasks.entries()){
   await page.locator('#taskPicker').selectOption(String(n));
   for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),pkg.id+' '+t.id+' overflow '+width);report.layouts++;}
   if(t.rows[0].accepted){
    await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),0,'blank answers');
    if(t.type==='choice'){const j=t.rows[0].options.findIndex(o=>!t.rows[0].accepted.includes(o.value));await page.locator(`[data-choice="0:${j}"]`).click();}
    else if(t.type==='sequence')await page.locator('[data-sequence-add="0:0"]').click();
    else {const j=t.bank.findIndex(o=>!t.rows[0].accepted.includes(o.value));await page.locator('[data-slot="0"]').click();await page.locator(`[data-token="${j}"]`).click();}
    await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),0,'wrong answers');await page.locator('#clearAnswer').click();
    for(const [i,row]of t.rows.entries()){
     if(t.type==='choice'){const j=row.options.findIndex(o=>row.accepted.includes(o.value));await page.locator(`[data-choice="${i}:${j}"]`).focus();await page.keyboard.press('Space');}
     else if(t.type==='sequence'){const indexes=order(row.tokens,row.accepted[0]);assert(indexes,'unbuildable sentence '+t.id);for(const j of indexes){await page.locator(`[data-sequence-add="${i}:${j}"]`).focus();await page.keyboard.press('Enter');}}
     else {const j=t.bank.findIndex(o=>row.accepted.includes(o.value));await page.locator(`[data-slot="${i}"]`).focus();await page.keyboard.press('Enter');await page.locator(`[data-token="${j}"]`).focus();await page.keyboard.press('Space');}
    }
    await page.locator('#checkAnswers').click();assert.equal(await page.locator('[data-result="correct"]').count(),t.rows.length,pkg.id+' '+t.id);assert((await page.locator('#result-0').innerText()).includes(t.rows[0].explanation));report.closed+=t.rows.length;
    await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(n=>document.querySelectorAll('[data-result="correct"]').length===n,t.rows.length);assert.equal(await page.locator('[data-result="correct"]').count(),t.rows.length);
   }else{
    if(t.type==='dialogue')await page.locator('[name="dialogueMode"][value="spoken"]').check();
    else {const drafts=t.wordRanges?t.modelAnswer.split('\n\n'):[t.modelAnswer];for(const [i,draft] of drafts.entries())await page.locator(`[data-written="${i}"]`).fill(draft);}
    for(const box of await page.locator('[data-criterion]').all())await box.check();await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('not an automatic grade'));
   }
   for(const selector of ['#courseAudio','#questVideo'])if(await page.locator(selector).count()){
    const el=page.locator(selector);await el.evaluate(a=>{a.muted=true;a.volume=0;a.preload='metadata';a.load();});await page.waitForFunction(sel=>document.querySelector(sel).readyState>=1,selector,{timeout:60000});
    const info=await el.evaluate(a=>({src:a.currentSrc,duration:a.duration,muted:a.muted,volume:a.volume}));assert(info.muted&&info.volume===0&&info.duration>1);await el.evaluate(a=>a.play());await page.waitForFunction(sel=>document.querySelector(sel).currentTime>0,selector);await el.evaluate(a=>a.pause());report.media.push(info);
   }
  }
  await page.evaluate(()=>QuestPlayer.go(0));await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('.picture-clues img')?.naturalWidth>0);await page.screenshot({path:path.join(out,pkg.id+'-mobile.png'),fullPage:true});
  const pdf=await ctx.request.get(base+'quests/'+pkg.id+'/'+Q.pdf);assert.equal(pdf.status(),200);assert.equal((await pdf.body()).subarray(0,5).toString(),'%PDF-');
  await page.goto(base+Q.courseUrl.replace('../../',''),{waitUntil:'domcontentloaded'});await page.waitForSelector(`.course-quest-shortcuts a[href="/quests/${pkg.id}/"]`);await page.locator(`.course-quest-shortcuts a[href="/quests/${pkg.id}/"]`).click();await page.waitForSelector('#startQuest');assert.equal(new URL(page.url()).pathname,'/quests/'+pkg.id+'/');
  report.blankWrongCorrect=true;report.keyboard=true;report.reload=true;report.fromCourse=true;report.pdf=true;report.errors=[...errors];assert.deepEqual(errors,[]);results.push(report);console.log(JSON.stringify(report));
 }
 fs.writeFileSync(path.join(out,live?'live-browser.json':'local-browser.json'),JSON.stringify(results,null,2));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
