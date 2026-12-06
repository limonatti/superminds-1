const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.EGE_BASE||'http://127.0.0.1:8787/';
const data=JSON.parse(fs.readFileSync('ege-kordik/assets/content.json'));
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
const context=await browser.newContext({viewport:{width:1440,height:1100}}),errors=[];
await context.addInitScript(()=>{HTMLMediaElement.prototype.play=function(){this.muted=true;this.volume=0;return Promise.resolve()}});
await context.route('**/sm-auth.js*',r=>r.fulfill({contentType:'application/javascript',body:`window.SM={presentationSession:async()=>null,watchPresentationAuth:()=>()=>{}};`}));
await context.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:''}));
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
const go=async(id,ex)=>{await page.goto(base+'ege-kordik/index.html?module='+id+(ex?'&ex='+ex:''));await page.locator('#activity h3').waitFor();await page.waitForFunction(()=>!document.querySelector('main').inert)};
try{
await go('topic-home','topic-home-3');
await page.getByRole('button',{name:'spend',exact:true}).click();await page.locator('#check').click();assert.match(await page.locator('#feedback').textContent(),/Пока нет/);
await page.getByRole('button',{name:'share',exact:true}).click();await page.locator('#check').click();assert.match(await page.locator('#feedback').textContent(),/Верно/);
await page.reload();await page.locator('#check').waitFor();assert.equal(await page.locator('[data-choice="share"]').getAttribute('aria-pressed'),'true');assert.match(await page.locator('#feedback').textContent(),/Верно/);
await go('topic-home','topic-home-2');
await page.locator('[data-col="0"][data-pair="0"]').click();await page.locator('[data-col="1"][data-pair="1"]').click();assert.match(await page.locator('#feedback').textContent(),/не подходит/);
for(let i=0;i<6;i++){await page.locator('[data-col="0"][data-pair="'+i+'"]').focus();await page.keyboard.press('Enter');await page.locator('[data-col="1"][data-pair="'+i+'"]').click()}
assert.match(await page.locator('#feedback').textContent(),/Все пары/);
await go('topic-home','topic-home-6');for(let i=0;i<6;i++)await page.locator('[data-token="'+i+'"]').click();await page.locator('#check').click();assert.match(await page.locator('#feedback').textContent(),/Верно/);
await go('lesson-1','lesson-1-3');await page.locator('[data-answer="0"]').fill('plays');await page.locator('[data-answer="1"]').fill('was');await page.locator('#check').click();assert.match(await page.locator('.quiz-row').nth(1).textContent(),/were/);
await go('topic-home','topic-home-8');await page.locator('#freeAnswer').fill('I share chores with my family. I wash the dishes every evening.');await page.locator('#check').click();await page.reload();await page.locator('#freeAnswer').waitFor();assert.match(await page.locator('#freeAnswer').inputValue(),/share chores/);
await page.locator('#materialsButton').click();assert.equal(await page.locator('.resource-card').count(),46);await page.locator('#resourceStatus').selectOption('digital');assert.equal(await page.locator('.resource-card').count(),20);await page.locator('#resourceSearch').fill('Gateway');assert.equal(await page.locator('.resource-card').count(),3);await page.locator('#closeMaterials').click();
await go('sounds','sounds-6');assert.equal(await page.locator('audio').getAttribute('src'),'assets/fipi-speaking.mp3');assert.equal(await page.locator('audio').getAttribute('autoplay'),null);
let walked=0;
for(const m of data.modules){await go(m.id);for(let i=0;i<m.activities.length;i++){await page.locator('#activitySelect').selectOption(String(i));assert(await page.locator('#activity').innerText(),m.id+' '+i);walked++} }
assert.equal(walked,475);
for(const width of [320,390,820,1440]){await page.setViewportSize({width,height:1000});await go('topic-home','topic-home-2');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);await page.screenshot({path:'/private/tmp/kordik-build/course-'+width+'.png',fullPage:true});await page.locator('#materialsButton').click();assert(await page.locator('#materials').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'dialog overflow '+width);await page.locator('#closeMaterials').click()}
assert.deepEqual(errors,[]);console.log(JSON.stringify({activities:walked,mobileWidths:[320,390,820,1440],typesTested:10,errors},null,2));
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
