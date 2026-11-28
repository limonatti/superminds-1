const {chromium}=require('playwright'),assert=require('node:assert/strict');
const base='http://127.0.0.1:8766/';
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});try{
 const ctx=await browser.newContext();await ctx.route('**/npm/@supabase/**',r=>r.fulfill({body:''}));
 // Entirely simulated accounts and remote storage: no production writes.
 await ctx.route('**/sm-auth.js?*',r=>r.fulfill({contentType:'text/javascript',body:`
 const read=()=>JSON.parse(localStorage.getItem('qa-cloud')||'{"alice":{"sb-4-1":{"values":["existing textbook answer"],"updatedAt":1}}}');
 window.SM={presentationSession:async()=>({id:localStorage.getItem('qa-user')||'alice'}),watchPresentationAuth:()=>()=>{},
 loadCourseWork:async(c,u)=>localStorage.getItem('qa-offline')?{ok:false}:{ok:true,answers:read()[u]||{}},
 saveCourseWork:async(c,rows,u)=>{if(localStorage.getItem('qa-offline'))return {ok:false};const cloud=read();cloud[u]={...cloud[u],...rows};localStorage.setItem('qa-cloud',JSON.stringify(cloud));return {ok:true,answers:cloud[u]};}};`}));
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'quests/focus4-progress-1-2/#challenge-01');await page.waitForFunction(()=>window.QuestPlayer?.getStore()?.loaded);
 await page.locator('[data-choice="0:1"]').click();await page.locator('#checkAnswers').click();
 const first=await page.evaluate(()=>QuestPlayer.getStore().records['quest:focus4-progress-1-2:01'].assessment.first);assert.equal(first.correct[0],true);
 await page.evaluate(async()=>{await QuestPlayer.getStore().flush();localStorage.setItem('qa-offline','yes');});
 await page.locator('[data-choice="1:0"]').click();await page.locator('#checkAnswers').click();await page.reload();
 await page.waitForFunction(()=>window.QuestPlayer?.getStore()?.user?.id==='alice'&&!document.querySelector('#taskControls').disabled);
 assert.deepEqual(await page.evaluate(()=>QuestPlayer.getStore().records['quest:focus4-progress-1-2:01'].assessment.first),first);
 assert.equal(await page.locator('[data-choice="1:0"]').getAttribute('aria-pressed'),'true');
 await page.evaluate(async()=>{localStorage.removeItem('qa-offline');await QuestPlayer.getStore().flush();});
 const remote=await page.evaluate(()=>JSON.parse(localStorage.getItem('qa-cloud')).alice);assert.deepEqual(remote['sb-4-1'].values,['existing textbook answer']);assert.deepEqual(remote['quest:focus4-progress-1-2:01'].assessment.first,first);
 await page.evaluate(async()=>{localStorage.setItem('qa-user','bob');await QuestPlayer.getStore().switchUser({id:'bob'});});
 await page.waitForFunction(()=>!document.querySelector('#progressReview').textContent.includes('First attempt saved'));
 assert.equal(await page.locator('.choice[aria-pressed="true"]').count(),0);assert.equal(await page.getByText('Answers and explanations',{exact:true}).count(),0);
 await page.evaluate(()=>QuestPlayer.showFinal());await page.waitForSelector('#skillReport');assert.equal(await page.evaluate(()=>ProgressCheck.summary()[0].independent),0);
 await page.evaluate(async()=>{localStorage.setItem('qa-user','alice');await QuestPlayer.getStore().switchUser({id:'alice'});});
 await page.waitForFunction(()=>ProgressCheck.summary()[0].independent===1);assert.deepEqual(await page.evaluate(()=>QuestPlayer.getStore().records['quest:focus4-progress-1-2:01'].assessment.first),first);
 // Shared writing controls retain the original one-draft and unrestricted two-draft behaviour.
 await page.goto(base+'quests/focus4-live-and-learn/#challenge-12');await page.waitForSelector('[data-written="0"]');await page.locator('[data-written="0"]').fill('A short draft.');for(const c of await page.locator('[data-criterion]').all())await c.check();await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('60–80'));
 await page.goto(base+'quests/focus4-opportunity-studio/#challenge-06');await page.waitForSelector('[data-written="1"]');await page.locator('[data-written="0"]').fill('My CV draft for teacher review.');await page.locator('[data-written="1"]').fill('My email draft for teacher review.');for(const c of await page.locator('[data-criterion]').all())await c.check();await page.locator('#checkAnswers').click();assert((await page.locator('#feedback').innerText()).includes('not an automatic grade'));assert(!(await page.locator('#wordCount').innerText()).includes('aim for'));
 assert.deepEqual(errors,[]);console.log('PASS first-attempt and practice persistence through offline reload/reconnect; simulated cloud, account isolation, unchanged textbook answers, original 60–80 range and unrestricted two-draft review.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
