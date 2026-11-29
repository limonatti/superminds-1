const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),catalogue=require('../quests/catalog.js');
const base=process.env.QUEST_BASE||'http://127.0.0.1:8766/',out=process.env.QUEST_QA_DIR||'tmp/qa/quest-library';fs.mkdirSync(out,{recursive:true});
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});try{
 const context=await browser.newContext(),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'quests/?course=outcomes-beginner',{waitUntil:'domcontentloaded'});await page.waitForSelector('#libraryFilters');
 const visible=()=>page.locator('#questCards article:not([hidden])');assert.equal(await visible().count(),18);
 assert.equal(await visible().getByRole('link',{name:'Open / print PDF ↗',exact:true}).count(),18);assert.equal(await visible().getByRole('link',{name:'Download PDF ↓',exact:true}).count(),18);
 const count=await page.locator('#questCount').innerText();assert(count.startsWith('18 activities'));
 for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:900});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:path.join(out,'library-'+width+'.png')});}
 await page.locator('#questType').selectOption('progress-check');assert.equal(await visible().count(),6);assert(new URL(page.url()).searchParams.get('type')==='progress-check');
 await page.locator('#questSearch').fill('museum farewell');assert.equal(await visible().count(),1);assert((await visible().innerText()).includes('The Museum Farewell Day'));
 await page.reload();assert.equal(await visible().count(),1);assert.equal(await page.locator('#questSearch').inputValue(),'museum farewell');
 await page.locator('#questType').selectOption('review');assert.equal(await visible().count(),0);assert(await page.locator('#noQuests').isVisible());
 await page.locator('#clearFilters').focus();await page.keyboard.press('Enter');assert.equal(await visible().count(),catalogue.length);assert.equal(await page.evaluate(()=>document.activeElement.id),'questCourse');assert(!new URL(page.url()).searchParams.has('course'));
 for(const course of [...new Set(catalogue.map(q=>q.course))]){await page.locator('#questCourse').selectOption(course);assert.equal(await visible().count(),catalogue.filter(q=>q.course===course).length,course);}
 await page.locator('#questCourse').selectOption('');for(const type of ['unit','progress-check','review']){await page.locator('#questType').selectOption(type);const expected=catalogue.filter(q=>type==='review'?!['unit','progress-check'].includes(q.scope):q.scope===type).length;assert.equal(await visible().count(),expected,type);}
 await page.goto(base+'quests/?course=invalid&type=invalid&q=%3Csvg%20onload%3Dalert(1)%3E');await page.waitForSelector('#libraryFilters');assert.equal(await page.locator('#questCourse').inputValue(),'');assert.equal(await page.locator('#questType').inputValue(),'');assert.equal(await visible().count(),0);assert.equal(await page.locator('#questCards svg').count(),0);
 const nojs=await browser.newContext({javaScriptEnabled:false}),fallback=await nojs.newPage();await fallback.goto(base+'quests/');assert.equal(await fallback.locator('#questCards article:visible').count(),catalogue.length);assert(!await fallback.locator('#libraryFilters').isVisible());
 assert.deepEqual(errors,[]);const report={cards:catalogue.length,allCourseFilters:true,allActivityFilters:true,combinedSearch:true,shareableUrlAndReload:true,emptyAndClear:true,keyboard:true,widths:[320,390,820,1440],pdfActionsPreserved:true,invalidParametersSafe:true,noJavaScriptFallback:true,errors};fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
