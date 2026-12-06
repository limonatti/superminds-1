const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EGE_BASE||'http://127.0.0.1:8787/';
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));try{
 await page.goto(base+'ege-kordik/route.html');await page.locator('.book-row').last().waitFor();assert.equal(await page.locator('.book-row').count(),46);
 await page.locator('#bookFilter').selectOption('different');assert.equal(await page.locator('.book-row').count(),5);
 await page.locator('#bookSearch').fill('Grammar for First');assert.equal(await page.locator('.book-row').count(),1);assert.match(await page.locator('.book-row').innerText(),/1st edition, ©2003/);await page.locator('.book-row summary').click();assert.match(await page.locator('.book-row').innerText(),/2nd edition, 2008/);assert.match(await page.locator('.book-row').innerText(),/не является обязательной загрузкой/);
 await page.locator('#bookSearch').fill('');await page.locator('#bookFilter').selectOption('available');assert.equal(await page.locator('.book-row').count(),14);
 await page.locator('#bookSearch').fill('Gateway');assert.equal(await page.locator('.book-row').count(),2);assert.match(await page.locator('.book-row').nth(1).innerText(),/2nd edition, 2016/);
 await page.locator('#weekSelect').selectOption('4');assert.match(await page.locator('#week').innerText(),/SB 44 ex\.4/);assert.equal(await page.locator('.homework li').count(),5);
 await page.locator('#weekSelect').selectOption('21');assert.match(await page.locator('#week').innerText(),/audio 07\/08/);assert.equal(await page.locator('.homework li').count(),5);
 for(const width of [320,390,1440]){await page.setViewportSize({width,height:1000});await page.locator('#bookSearch').fill('');await page.locator('#bookFilter').selectOption('different');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.locator('#bookFilter').scrollIntoViewIfNeeded();await page.screenshot({path:'/private/tmp/kordik-book-audit/editions-'+width+'.png'});}
 const pdf=await page.request.get(base+'ege-kordik/downloads/route-by-books-to-may.pdf');assert(pdf.ok());assert.equal((await pdf.body()).subarray(0,4).toString(),'%PDF');assert.deepEqual(errors,[]);
 console.log(JSON.stringify({inventoryEntries:46,received:14,differentEditions:5,gatewayLevels:2,updatedWeeks:[5,22],mobileOverflow:false,errors}));
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
