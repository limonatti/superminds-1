const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const base=process.env.QUEST_BASE||'http://127.0.0.1:8766/',out=process.env.QUEST_QA_DIR||'/tmp/focus4-unit1-journey';
const catalog=require('../quests/catalog.js').filter(q=>q.course==='focus-4'&&q.unit===1);
(async()=>{fs.mkdirSync(out,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
try{const ctx=await browser.newContext({viewport:{width:1440,height:1000}}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(base,{waitUntil:'domcontentloaded',timeout:60000});
await page.locator('.crs-row').filter({has:page.locator('.t',{hasText:/^Focus 4$/})}).click();
await page.waitForSelector('.course-quest-shortcuts');
assert.equal(await page.locator('[data-cf-unit]').inputValue(),'1');assert.equal(await page.locator('[data-cf-page]').inputValue(),'4');
const nav=page.locator('.course-quest-shortcuts');assert.equal(await nav.locator('div').count(),9);
const labels={unit:await page.locator('[data-cf-unit] option:checked').innerText(),book:await page.locator('[data-book="sb"]').innerText()};
for(const q of catalog){const play=nav.getByRole('link',{name:'Start '+q.title,exact:true}),pdf=nav.getByRole('link',{name:'Open or print '+q.title+' PDF',exact:true});assert(await play.isVisible());assert.equal(await play.getAttribute('href'),q.web);assert.equal(await pdf.getAttribute('href'),q.pdf);}
assert((await nav.getByRole('link',{name:'Start The Future Academy',exact:true}).boundingBox()).y<650);
await page.screenshot({path:path.join(out,'course-desktop.png'),fullPage:true});await page.setViewportSize({width:390,height:844});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.screenshot({path:path.join(out,'course-mobile.png'),fullPage:true});
await nav.getByRole('link',{name:'Start The Future Academy',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#saveStatus')?.textContent.includes('Guest'),{},{timeout:60000});await page.locator('#startQuest').click();await page.waitForSelector('#taskTitle');assert((await page.locator('#taskTitle').innerText()).length>0);
await page.getByRole('link',{name:'Quest library',exact:true}).click();assert((await page.locator('.course-quest-entry').count())>=catalog.length);
const pdfs=[];
for(const q of catalog){const card=page.locator('article').filter({has:page.getByRole('heading',{name:q.title,exact:true})});assert.equal(await card.getByRole('link',{name:'Start quest',exact:false}).getAttribute('href'),q.web);assert.equal(await card.locator('a[download]').getAttribute('href'),q.pdf);const response=await ctx.request.head(new URL(q.pdf,base).href,{timeout:60000});assert.equal(response.status(),200);assert(/application\/pdf/.test(response.headers()['content-type']));pdfs.push({id:q.id,bytes:Number(response.headers()['content-length'])});}
assert.deepEqual(errors,[]);const report={fromCatalogue:true,defaultPage:4,labels,unit1Pairs:catalog.length,firstQuestVisible:true,mobile:true,libraryAndDownloadLinks:true,pdfHeads:pdfs,errors};fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
