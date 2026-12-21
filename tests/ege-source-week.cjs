/* Original-source EGE course: real data/renderer, isolated test authorization. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const course = path.join(root, 'ege-kordik');
const week=process.env.EGE_WEEK==='2'?'week2':'week1';
const data = JSON.parse(fs.readFileSync(path.join(course, 'assets/'+week+'-source.json'), 'utf8'));
const sessions = data.sessions.filter(s => !s.hidden);
const blocks = sessions.flatMap(s => s.blocks.map(b => ({ ...b, session: s.id })));
const sourced = blocks.filter(b => b.sourceView?.sources?.length);
const forbidden = new Set(['answer', 'answers', 'correct', 'accepted', 'explanation', 'explanations', 'model', 'models', 'audioTranscript', 'guideMarkdown']);
function scan(value, location = 'public data') {
  if (Array.isArray(value)) return value.forEach((item, i) => scan(item, location + '.' + i));
  if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) {
    assert(!forbidden.has(key), 'Private key: ' + location + '.' + key);
    scan(item, location + '.' + key);
  }
}
scan(data);
assert.equal(sessions.filter(s => s.kind === 'lesson').length, 3);
assert.equal(sessions.filter(s => s.kind === 'homework').length, 5);
assert.equal(new Set(data.sessions.flatMap(s => s.blocks.map(b => b.id))).size, data.sessions.reduce((n,s) => n + s.blocks.length, 0));
for (const s of sessions) {
  assert(s.sourceDriven, s.id + ': source-driven navigation');
  assert.equal(s.blocks.reduce((n,b) => n + b.minutes, 0), s.duration, s.id + ': minutes');
  assert(s.kind === 'lesson' ? s.duration === 60 : s.duration >= 25 && s.duration <= 30, s.id + ': planned duration');
  assert(s.blocks.some(b => b.sourceView?.sources?.length), s.id + ': original book material');
}
for (const b of blocks) {
  assert(!b.interaction, b.id + ': no substituted workbench task');
  if (b.audio) assert(fs.statSync(path.join(course, b.audio)).size > 1000, b.id + ': original audio file');
  for (const source of b.sourceView?.sources || []) {
    assert(fs.statSync(path.join(course, source.image)).size > 1000, b.id + ': source image');
    assert(source.bookTitle && source.page && source.pdfPage, b.id + ': source attribution');
    assert.equal(source.box.length, 4);
    const [x,y,w,h] = source.box;
    assert(x >= 0 && y >= 0 && w > 0 && h > 0 && x+w <= 1.002 && y+h <= 1.002, b.id + ': source bounds');
    assert(source.size.length === 2 && source.size.every(n => n > 0));
  }
}
async function serve() {
  const server = http.createServer((req,res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      const file = path.resolve(root,'.'+pathname);
      if (!file.startsWith(root+path.sep) || pathname.split('/').some(p => p.startsWith('.'))) throw Error();
      const types = {'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.pdf':'application/pdf','.svg':'image/svg+xml'};
      res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':fs.statSync(file).size});
      fs.createReadStream(file).pipe(res);
    } catch {res.writeHead(404);res.end('Not found');}
  });
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  return {server,base:'http://127.0.0.1:'+server.address().port+'/'};
}
async function run() {
  if (process.env.EGE_STATIC_ONLY) { console.log(JSON.stringify({status:'PASS',sessions:sessions.length,sourceExercises:sourced.length})); return; }
  const local = process.env.EGE_BASE ? null : await serve();
  const base = process.env.EGE_BASE || local.base;
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});
  const output = process.env.EGE_SCREENSHOTS || '/private/tmp/ege-source-qa';
  fs.mkdirSync(output,{recursive:true});
  const errors=[],failed=[];
  async function context(role) {
    const ctx=await browser.newContext({viewport:{width:1360,height:1000}});
    ctx.restoreRoutes = async () => {
    await ctx.route('https://cdn.jsdelivr.net/**',r=>r.fulfill({body:''}));
    await ctx.route('**/sm-auth.js*',r=>r.fulfill({contentType:'application/javascript',body:`
      window.__privateCalls=0;window.__gradeCalls=[];window.__role=${JSON.stringify(role)};
      const user={id:'00000000-0000-4000-8000-000000000001'};
      window.SM={presentationSession:async()=>window.__role==='guest'?null:user,watchPresentationAuth:()=>()=>{},myProfile:async()=>({role:window.__role}),
      loadCourseWork:async()=>({ok:true,answers:JSON.parse(localStorage.getItem('qa-cloud')||'{}')}),
      saveCourseWork:async(course,records)=>{const all={...JSON.parse(localStorage.getItem('qa-cloud')||'{}'),...records};localStorage.setItem('qa-cloud',JSON.stringify(all));return {ok:true,answers:all}},
      teacherCourseMaterial:async()=>{window.__privateCalls++;return window.__role==='teacher'?{ok:true,data:{guideMarkdown:'PRIVATE TEACHER SENTINEL',blocks:${JSON.stringify(Object.fromEntries(sourced.map(b=>[b.id,{notes:'PRIVATE BLOCK NOTE',models:['PRIVATE MODEL SENTINEL']}])) )}}}:{ok:false}},
      gradePrivateCourse:async(resource,id,answers)=>{window.__gradeCalls.push({resource,id,answers});return window.__role==='guest'?{ok:false,error:'Войдите для проверки'}:{ok:true,results:Object.fromEntries(Object.entries(answers).map(([k,v])=>[k,v?'incorrect':'blank']))}},
      myStudents:async()=>[],myTeacher:async()=>null};` }));
    };
    await ctx.restoreRoutes();
    ctx.on('page',p=>{p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failed.push(r.url());});});
    return ctx;
  }
  async function open(page,b) {
    await page.goto(base+'ege-kordik/'+week+'.html?'+new URLSearchParams({session:b.session,task:b.id}));
    await page.locator('#exercise[open]').waitFor();
    await page.locator('#sourcePanel .focus-document').waitFor();
    assert.equal(await page.locator('#sourcePanel .focus-document image').count(),b.sourceView.sources.length,b.id+': all source regions');
    assert.equal(await page.locator('#fields [data-answer]').count(),b.fields?.length||0,b.id+': original numbered controls');
    assert.equal(await page.locator('.language-workbench').count(),0,b.id+': no substituted activity');
    const ids=await page.locator('[id]').evaluateAll(nodes=>nodes.map(n=>n.id));
    assert.equal(new Set(ids).size,ids.length,b.id+': unique DOM ids');
    for (const image of await page.locator('#sourcePanel image').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))) {
      const response=await page.request.get(new URL(image,page.url()).href);
      assert(response.ok(),b.id+': source loads');
    }
  }
  try {
    const student=await context('student'), page=await student.newPage();
    const selected=sessions.map(s=>sourced.find(b=>b.session===s.id && b.fields?.some(f=>!f.options))||sourced.find(b=>b.session===s.id));
    for (const b of (week==="week2"?sourced:selected)) {
      await open(page,b);
      assert.equal(await page.evaluate(()=>window.__privateCalls),0);
      const f=b.fields?.find(f=>!f.options);
      if (f) {
        const input=page.locator('[data-answer='+JSON.stringify(f.id)+']');
        await input.fill('QA preserved answer');
        await page.reload();await page.locator('#exercise[open]').waitFor();
        assert.equal(await page.locator('[data-answer='+JSON.stringify(f.id)+']').inputValue(),'QA preserved answer',b.id+': restore');
      }
      if(b.audio){await page.locator('#exerciseAudio audio').evaluate(el=>el.load());await page.waitForFunction(()=>{const a=document.querySelector('#exerciseAudio audio');return a&&Number.isFinite(a.duration)&&a.duration>0;});}
      assert(!await page.locator('body').textContent().then(t=>t.includes('PRIVATE TEACHER SENTINEL')));
    }
    const audioBlocks=[...new Map(blocks.filter(b=>b.audio).map(b=>[b.audio,b])).values()];
    for(const b of audioBlocks){
      await open(page,b);
      await page.locator('#exerciseAudio audio').evaluate(a=>{a.muted=true;a.volume=0;a.load();});
      await page.waitForFunction(()=>{const a=document.querySelector('#exerciseAudio audio');return a&&Number.isFinite(a.duration)&&a.duration>0;});
      await page.locator('#exerciseAudio audio').evaluate(a=>a.play());
      await page.waitForFunction(()=>document.querySelector('#exerciseAudio audio').currentTime>0);
      await page.locator('#exerciseAudio audio').evaluate(a=>a.pause());
    }
    const sample=selected.find(b=>b.session.includes(week==='week2'?'lesson4':'lesson2'))||selected[1];
    await open(page,sample);
    await page.screenshot({path:path.join(output,'exercise-desktop.png')});
    // Chromium stalls about:blank popup assets when Playwright routes are installed (#43496).
    await student.unrouteAll();
    const printedEvent=student.waitForEvent('page');
    await page.locator('#printBlock').click();
    const printed=await printedEvent;
    await printed.waitForLoadState('domcontentloaded');
    assert.equal(await printed.locator('.original-task svg image').count(),sample.sourceView.sources.length,'Print retains original crops');
    await printed.evaluate(async()=>Promise.all([...document.querySelectorAll('svg image')].map(el=>new Promise((resolve,reject)=>{const image=new Image();image.onload=resolve;image.onerror=reject;image.src=el.getAttribute('href');}))));
    assert.equal(await printed.locator('.item').count(),0,'Original worksheet fields are not duplicated');
    const printedText=await printed.locator('body').textContent();
    assert(!printedText.includes('QA preserved answer')&&!printedText.includes('PRIVATE TEACHER SENTINEL'),'Print excludes answers and keys');
    await printed.pdf({path:path.join(output,'original-exercise.pdf'),format:'A4',printBackground:true});
    await printed.close();
    await student.restoreRoutes();
    await page.locator('#close').click();
    await page.locator('.source-reader').waitFor();
    const selector=page.getByRole('combobox',{name:'Страница или упражнение'});
    const pages=await selector.locator('option').count();
    if(pages>1){await selector.selectOption('1');await page.waitForFunction(()=>{const el=document.querySelector('.source-page-paper>img');return el?.complete&&el.naturalWidth>0;});await selector.selectOption('0');}
    await page.screenshot({path:path.join(output,'lesson-desktop.png')});
    await page.setViewportSize({width:390,height:844});
    await open(page,sample);
    assert(await page.locator('#exercise').evaluate(el=>el.scrollWidth<=el.clientWidth+2),'Mobile dialog horizontal overflow');
    await page.screenshot({path:path.join(output,'exercise-mobile.png')});
    await page.keyboard.press('Escape');assert.equal(await page.locator('#exercise[open]').count(),0);
    const entry=page.locator('.source-exercise-entry').first();
    await entry.focus();await page.keyboard.press('Enter');await page.locator('#exercise[open]').waitFor();
    await page.keyboard.press('Escape');
    await page.screenshot({path:path.join(output,'lesson-mobile.png')});
    const teacher=await context('teacher'),tp=await teacher.newPage();
    await open(tp,sample);
    await tp.locator('#close').click();
    await tp.locator('#teacherToggle').waitFor({state:'visible'});await tp.locator('#teacherToggle').click();
    assert((await tp.locator('#teacherGuide').textContent()).includes('PRIVATE TEACHER SENTINEL'));
    await tp.locator('[data-source-exercise='+JSON.stringify(sample.id)+']').last().click();
    assert((await tp.locator('#teacherKeys').textContent()).includes('PRIVATE BLOCK NOTE'));
    assert(await tp.locator('#teacherKeys').isVisible());
    const guest=await context('guest'),gp=await guest.newPage();await open(gp,sample);
    assert.equal(await gp.evaluate(()=>window.__privateCalls),0);
    assert.equal(await gp.locator('#teacherToggle:visible').count(),0);
    assert.deepEqual(errors,[],'Browser errors');assert.deepEqual(failed,[],'Failed same-origin assets');
    const result={status:'PASS',sessions:sessions.length,sourceExercises:sourced.length,browserSessions:selected.length,audioPlayedSilently:audioBlocks.length,screenshots:output};
    fs.writeFileSync(path.join(output,'result.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
  } finally {await browser.close();if(local)await new Promise(resolve=>local.server.close(resolve));}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
