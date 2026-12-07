/* Real public curriculum and player; mocked authorization boundaries, no private keys. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'ege-kordik/assets/week1-intensive.json'), 'utf8'));
const blocks = data.sessions.flatMap(session => session.blocks.map(block => ({ ...block, session: session.id })));
const interactive = blocks.filter(block => block.interaction);
const visibleBlocks = blocks.filter(block => !data.sessions.find(session => session.id === block.session).hidden);
const kinds = ['sort', 'assemble', 'match', 'repair', 'evidence', 'recall', 'roleplay'];
const forbidden = new Set(['answer', 'answers', 'correct', 'accepted', 'explanation', 'explanations', 'model', 'models', 'audioTranscript', 'guideMarkdown']);
function scan(value, location = 'curriculum') {
  if (Array.isArray(value)) return value.forEach((item, index) => scan(item, location + '.' + index));
  if (value && typeof value === 'object') for (const [key, item] of Object.entries(value)) {
    assert(!forbidden.has(key), 'Private key in public data: ' + location + '.' + key);
    scan(item, location + '.' + key);
  }
}
scan(data);
assert.equal(new Set(blocks.map(block => block.id)).size, blocks.length, 'Unique block IDs');
for (const session of data.sessions) {
  assert.equal(session.blocks.reduce((sum, block) => sum + Number(block.minutes), 0), session.duration, session.id + ': total minutes');
}
for (const kind of kinds) assert(interactive.some(block => block.interaction.kind === kind), 'Missing mechanic: ' + kind);
for (const block of interactive) {
  assert.equal(new Set(block.fields.map(field => field.id)).size, block.fields.length, block.id + ': unique fields');
  assert(block.id.startsWith('w1i-'), block.id + ': intensive IDs must not overwrite previous work');
  if (block.audio) assert(fs.existsSync(path.join(root, 'ege-kordik', block.audio)), 'Missing audio: ' + block.audio);
}
const sample = kind => interactive.find(block => block.interaction.kind === kind);
const speaking = sample('roleplay');
const speakingField = speaking.fields[0];
const studentId = '00000000-0000-4000-8000-000000000002';
const reviewedRecord = { state: { answers: { [speakingField.id]: 'SAVED STUDENT NOTES' }, workbench: { notesHidden: true, questionIndex: 0 } }, values: ['SAVED STUDENT NOTES'], updatedAt: 1 };
const privateFixture = { guideMarkdown: 'PRIVATE TEACHER GUIDE', blocks: Object.fromEntries(interactive.map(block => [block.id, { notes: 'PRIVATE TEACHER NOTES' }])) };
const pick = block => new URLSearchParams({ session: block.session, task: block.id }).toString();

async function serve() {
  const server = http.createServer((request, response) => {
    let file;
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      file = path.resolve(root, '.' + pathname);
      if (!file.startsWith(root + path.sep) || pathname.split('/').some(part => part.startsWith('.'))) throw Error('Forbidden');
      if (fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
      const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.pdf': 'application/pdf', '.svg': 'image/svg+xml' };
      response.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Content-Length': fs.statSync(file).size });
      fs.createReadStream(file).pipe(response);
    } catch { response.writeHead(404); response.end('Not found'); }
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return { server, base: 'http://127.0.0.1:' + server.address().port + '/' };
}

(async () => {
  const local = process.env.EGE_BASE ? null : await serve();
  const base = process.env.EGE_BASE || local.base;
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const errors = [];
  async function context(role) {
    const context = await browser.newContext({ viewport: { width: 1360, height: 1000 }, permissions: ['microphone'] });
    await context.route('https://cdn.jsdelivr.net/**', route => route.fulfill({ body: '' }));
    await context.route('**/sm-auth.js*', route => route.fulfill({ contentType: 'application/javascript', body: `
      window.__role=${JSON.stringify(role)};window.__privateCalls=0;window.__gradeCalls=[];window.__saveCalls=0;window.__authWatch=[];
      const user={id:'00000000-0000-4000-8000-000000000001'};
      window.SM={presentationSession:async()=>window.__role==='guest'?null:user,watchPresentationAuth:fn=>{window.__authWatch.push(fn);return()=>{}},myProfile:async()=>({role:window.__role}),
        loadCourseWork:async()=>({ok:true,answers:JSON.parse(localStorage.getItem('fake-cloud')||'{}')}),
        saveCourseWork:async(course,records)=>{window.__saveCalls++;const all={...JSON.parse(localStorage.getItem('fake-cloud')||'{}'),...records};localStorage.setItem('fake-cloud',JSON.stringify(all));return {ok:true,answers:all}},
        teacherCourseMaterial:async resource=>{window.__privateCalls++;return window.__role==='teacher'?{ok:true,data:${JSON.stringify(role === 'teacher' ? privateFixture : null)}}:{ok:false,data:null}},
        gradePrivateCourse:async(resource,id,answers)=>{window.__gradeCalls.push({resource,id,answers});if(window.__role==='guest')return {ok:false,error:'Для проверки войдите в аккаунт'};return {ok:true,results:Object.fromEntries(Object.entries(answers).map(([key,value])=>[key,value?'incorrect':'blank']))}},
        myStudents:async()=>[{student_id:${JSON.stringify(studentId)},name:'Тестовая ученица',data:{__coursework:{'ege-kordik':{${JSON.stringify(speaking.id)}:${JSON.stringify(reviewedRecord)}}}}}],
        myTeacher:async()=>({teacher_id:'00000000-0000-4000-8000-000000000003'}),recordingUpload:async()=>({ok:true,url:'chat-recordings:teacher/student/audio.webm'}),recordingUrl:async()=>''};
    ` }));
    return context;
  }
  function key(page, focus) { return page.locator('[data-lw-focus=' + JSON.stringify(focus) + ']'); }
  async function open(page, block) {
    await page.goto(base + 'ege-kordik/week1.html?' + pick(block));
    try { await page.locator('dialog[open]').waitFor({ timeout: 10000 }); }
    catch (error) { throw Error(block.id + ': dialog did not open; ' + await page.locator('#pageMessage').textContent() + '; page errors: ' + JSON.stringify(errors)); }
    if (block.interaction) await page.locator('.language-workbench').waitFor();
    const ids = await page.locator('[id]').evaluateAll(elements => elements.map(element => element.id));
    assert.equal(new Set(ids).size, ids.length, block.id + ': DOM IDs must be unique');
    assert.equal(await page.locator('#fields [data-field]').count(), block.fields?.length || 0, block.id + ': every field rendered');
    assert.equal(await page.locator('#fields .field-result').count(), block.fields?.length || 0, block.id + ': feedback slots');
  }
  async function record(page, block) {
    return page.evaluate(id => {
      const value = Object.keys(localStorage).find(name => name.startsWith('coursework-v2:ege-kordik:') && !name.includes(':edit:'));
      return value ? JSON.parse(localStorage.getItem(value)).records[id] : null;
    }, block.id);
  }
  const joined = tokens => tokens.join(' ').replace(/\s+([.,?!])/g, '$1').replace(/\s+/g, ' ').trim();
  try {
    if (process.env.EGE_SORT_ONLY) {
      const block = sample('sort'), output = process.env.EGE_SCREENSHOTS || '/private/tmp/ege-intensive-sort';
      fs.mkdirSync(output, { recursive: true });
      for (const width of [320, 390, 1360]) {
        const student = await context('student'), page = await student.newPage();
        page.on('pageerror', error => errors.push(error.message));
        await page.setViewportSize({ width, height: width < 500 ? 780 : 1000 });
        await open(page, block);
        if (width > 900) {
          const board = await page.locator('.lw-sort-board').boundingBox(), category = await page.locator('.lw-category').first().boundingBox();
          assert(Math.abs(board.y - category.y) < 3, 'Desktop groups start beside the phrase bank');
          assert(category.y < 950, 'Desktop groups visible on opening');
        }
        const expected = {};
        for (let index = 0; index < block.fields.length; index++) {
          const field = block.fields[index], category = block.interaction.categories[index % block.interaction.categories.length];
          const card = key(page, 'sort:card:' + field.id);
          if (index % 2) { await card.focus(); await page.keyboard.press('Enter'); } else await card.click();
          const dock = page.locator('.lw-sort-dock'), bounds = await dock.boundingBox();
          assert(bounds && bounds.y >= 0 && bounds.y + bounds.height <= page.viewportSize().height + 2, width + ': selected phrase dock stays in viewport');
          assert.equal(await key(page, 'sort:card:' + field.id).evaluate(element => getComputedStyle(element).backgroundColor), 'rgb(119, 46, 67)', 'Selected phrase remains legible on hover');
          assert.equal(await page.locator('.lw-sort-dock-caption').textContent(), field.label);
          if (index === 0) await page.screenshot({ path: path.join(output, 'sort-' + width + '-selected.png') });
          const action = key(page, 'sort:dock:' + category.value);
          if (index % 2) { await action.focus(); await page.keyboard.press('Space'); } else await action.click();
          expected[field.id] = category.value;
          assert.deepEqual((await record(page, block)).state.answers, expected);
          assert.equal(await page.locator('.lw-sort-dock').count(), 0);
          if (index === 2) {
            await page.reload(); await page.locator('.language-workbench').waitFor();
            assert.deepEqual((await record(page, block)).state.answers, expected);
            for (const [id, value] of Object.entries(expected)) assert.equal(await page.locator('[data-category=' + JSON.stringify(value) + '] [data-field=' + JSON.stringify(id) + ']').count(), 1);
          }
          assert(await page.locator('#exercise').evaluate(element => element.scrollWidth <= element.clientWidth + 1), width + ': no dialog overflow');
        }
        const first = block.fields[0]; await key(page, 'sort:reset:' + first.id).click();
        assert.equal((await record(page, block)).state.answers[first.id], undefined);
        await key(page, 'sort:dock:' + block.interaction.categories[0].value).click();
        assert.equal((await record(page, block)).state.answers[first.id], block.interaction.categories[0].value);
        await page.screenshot({ path: path.join(output, 'sort-' + width + '-complete.png') });
        await student.close();
      }
      assert.deepEqual(errors, []);
      console.log(JSON.stringify({ sortDock: true, distributionsPerViewport: block.fields.length + 1, keyboard: true, tap: true, reload: true, desktopSideBySide: true, viewports: [320, 390, 1360], screenshots: output }));
      return;
    }
    const student = await context('student'), page = await student.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base + 'ege-kordik/week1.html');
    await page.locator('#sessionLibrary').waitFor();
    assert.equal(await page.locator('[data-session-open]').count(), data.sessions.filter(session => !session.hidden).length);
    assert.equal(await page.locator('#teacherToggle').isVisible(), false);
    assert.equal(await page.evaluate(() => window.__privateCalls), 0);
    for (const session of data.sessions.filter(item => !item.hidden)) {
      await page.locator('[data-session-kind=' + JSON.stringify(session.kind) + ']').click();
      await page.locator('[data-session-open=' + JSON.stringify(session.id) + ']').click();
      assert((await page.locator('#selectedSessionLabel').textContent()).includes(session.title));
      assert.equal(await page.locator(session.intensive ? '[data-studio-task]' : '[data-focus-open]').count(), session.blocks.length, session.id + ': lesson navigation');
    }
    const interacted = {};
    for (const kind of kinds) {
      const block = sample(kind), field = block.fields[0], fid = field.id;
      await open(page, block);
      switch (kind) {
        case 'sort':
          await key(page, 'sort:card:' + fid).focus(); await page.keyboard.press('Enter');
          await key(page, 'sort:category:' + block.interaction.categories[0].value).click();
          interacted[kind] = block.interaction.categories[0].value;
          break;
        case 'assemble':
          for (let index = 0; index < field.tokens.length; index++) await key(page, 'assemble:bank:' + fid + ':' + index).click();
          interacted[kind] = joined(field.tokens);
          break;
        case 'match':
          await key(page, 'match:row:' + fid).click(); await key(page, 'match:choice:0').click();
          interacted[kind] = block.interaction.choices[0];
          break;
        case 'repair':
          await key(page, 'repair:token:' + fid + ':0').click(); await key(page, 'repair:replacement:' + fid + ':0').click();
          interacted[kind] = joined([field.replacements[0], ...field.original.slice(1)]);
          break;
        case 'evidence':
          await key(page, 'evidence:' + fid + ':0').click(); interacted[kind] = field.options[0];
          break;
        case 'recall': case 'roleplay':
          await key(page, 'speaking:note:' + fid).fill('MY PRIVATE DRAFT');
          await key(page, 'speaking:toggle').click();
          if ((block.interaction.questions || block.prompts || []).length > 1) await key(page, 'speaking:next').click();
          interacted[kind] = 'MY PRIVATE DRAFT';
          break;
      }
      const before = await record(page, block);
      assert.equal(before.state.answers[fid], interacted[kind], kind + ': autosave after action');
      await page.reload(); await page.locator('.language-workbench').waitFor();
      assert.deepEqual((await record(page, block)).state, before.state, kind + ': reload restores state');
      if (kind === 'assemble') assert.equal(await page.locator('.lw-token.is-placed').count(), field.tokens.length);
      if (kind === 'recall' || kind === 'roleplay') {
        assert(await page.locator('.lw-speaking-notes').isHidden());
        await key(page, 'speaking:toggle').click();
        assert.equal(await key(page, 'speaking:note:' + fid).inputValue(), 'MY PRIVATE DRAFT');
      } else {
        await page.locator('#check').click(); await page.waitForFunction(() => window.__gradeCalls.length > 0);
        assert.equal((await page.evaluate(() => window.__gradeCalls))[0].resource, 'ege-kordik-intensive-20261209');
        await page.locator('[data-field=' + JSON.stringify(fid) + '] .field-result.incorrect').waitFor();
      }
      for (const width of [320, 390, 1360]) {
        await page.setViewportSize({ width, height: 1000 });
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), kind + ': page overflow ' + width);
        assert(await page.locator('#exercise').evaluate(element => element.scrollWidth <= element.clientWidth + 1), kind + ': dialog overflow ' + width);
      }
    }
    // Every actual exercise mounts; each audio URL is a real local file, not a placeholder.
    let audioCount = 0;
    for (const block of visibleBlocks) {
      await open(page, block);
      const intensive = data.sessions.find(session => session.id === block.session).intensive;
      if (intensive) assert.equal(await page.locator('#fields [data-field]:visible').count(), block.fields?.length || 0, block.id + ': all intensive fields visible');
      if (intensive && !block.interaction && block.fields?.length) {
        const field = block.fields[0], row = page.locator('#fields [data-field=' + JSON.stringify(field.id) + ']');
        const value = field.options?.[0] || 'MY SAVED WRITING';
        if (field.options) await row.locator('[data-choice]').first().click();
        else await row.locator('[data-answer]').fill(value);
        assert.equal((await record(page, block)).state.answers[field.id], value, block.id + ': ordinary fields autosave');
        if (block.type === 'write') {
          assert(await page.locator('#check').isHidden());
          assert((await page.locator('#wordCount').textContent()).includes('3 слов'));
        }
      }
      if (block.audio) {
        assert(fs.existsSync(path.join(root, 'ege-kordik', block.audio)), block.id + ': audio file exists');
        await page.locator('#exerciseAudio audio').waitFor();
        try { await page.waitForFunction(() => Number.isFinite(document.querySelector('#exerciseAudio audio').duration), null, { timeout: 10000 }); }
        catch { throw Error(block.id + ': audio did not load: ' + JSON.stringify(await page.locator('#exerciseAudio audio').evaluate(audio => ({ src: audio.currentSrc, readyState: audio.readyState, networkState: audio.networkState, error: audio.error?.message, duration: audio.duration })))); }
        assert(await page.locator('#exerciseAudio audio').evaluate(audio => audio.duration > 1)); audioCount++;
      }
    }
    assert(audioCount > 0, 'Actual original audio is attached');
    await open(page, speaking);
    await page.locator('#recordStart').click(); await page.locator('#recordStop').waitFor({ state: 'visible' });
    await page.waitForTimeout(350); await page.locator('#recordStop').click(); await page.locator('#recordUpload').waitFor({ state: 'visible' });
    await page.locator('#recordUpload').click();
    await page.waitForFunction(id => JSON.parse(localStorage.getItem('fake-cloud') || '{}')[id]?.recording?.url?.startsWith('chat-recordings:'), speaking.id);
    await key(page, 'speaking:note:' + speakingField.id).fill('DO NOT PRINT MY DRAFT');
    const printPending = page.waitForEvent('popup'); await page.locator('#printBlock').click();
    const print = await printPending; await print.waitForLoadState();
    assert(!(await print.locator('body').textContent()).includes('DO NOT PRINT MY DRAFT'));
    assert(!(await print.locator('body').textContent()).includes('PRIVATE TEACHER'));
    assert.equal(await print.locator('input,textarea,.teacher-key').count(), 0); await print.close();
    await page.locator('#close').click();
    const sessionPrintPending = page.waitForEvent('popup'); await page.locator('#printSession').click();
    const sessionPrint = await sessionPrintPending; await sessionPrint.waitForLoadState();
    const session = data.sessions.find(item => item.id === speaking.session);
    assert.equal(await sessionPrint.locator('section').count(), session.blocks.length);
    const printed = await sessionPrint.locator('body').textContent();
    for (const block of session.blocks) { assert(printed.includes(block.title)); for (const field of block.fields || []) assert(printed.includes(field.label)); }
    await sessionPrint.close(); await student.close();

    const teacher = await context('teacher'), review = await teacher.newPage();
    review.on('pageerror', error => errors.push(error.message));
    await review.goto(base + 'ege-kordik/week1.html?session=' + speaking.session);
    await review.locator('#teacherToggle').waitFor({ state: 'visible' }); await review.locator('#teacherToggle').click();
    await review.locator('#studentSelect option[value=' + JSON.stringify(studentId) + ']').waitFor({ state: 'attached' });
    await review.locator('#studentSelect').selectOption(studentId);
    await review.locator('[data-studio-task=' + JSON.stringify(speaking.id) + ']').click();
    await review.locator('dialog[open] .language-workbench').waitFor();
    assert(await review.locator('.lw-speaking-notes').isHidden());
    await key(review, 'speaking:toggle').click();
    assert.equal(await key(review, 'speaking:note:' + speakingField.id).inputValue(), 'SAVED STUDENT NOTES');
    assert(await key(review, 'speaking:note:' + speakingField.id).evaluate(input => input.readOnly));
    if ((speaking.interaction.questions || speaking.prompts || []).length > 1) await key(review, 'speaking:next').click();
    assert.equal(await review.evaluate(() => window.__saveCalls), 0, 'Review navigation must not write student or teacher work');
    assert(await review.locator('#teacherKeys').isVisible());
    assert((await review.locator('#teacherKeys').textContent()).includes('PRIVATE TEACHER NOTES'));
    const teacherPrintPending = review.waitForEvent('popup'); await review.locator('#printBlock').click();
    const teacherPrint = await teacherPrintPending; await teacherPrint.waitForLoadState();
    assert(!(await teacherPrint.locator('body').textContent()).includes('PRIVATE TEACHER NOTES')); await teacherPrint.close();
    await teacher.close();

    const guest = await context('guest'), guestPage = await guest.newPage();
    await open(guestPage, sample('match'));
    await key(guestPage, 'match:row:' + sample('match').fields[0].id).click(); await key(guestPage, 'match:choice:0').click();
    await guestPage.reload(); await guestPage.locator('.language-workbench').waitFor();
    assert.equal((await record(guestPage, sample('match'))).state.answers[sample('match').fields[0].id], sample('match').interaction.choices[0]);
    await guestPage.locator('#check').click(); await guestPage.locator('#feedback').filter({ hasText: 'Для проверки войдите в аккаунт' }).waitFor();
    assert.equal(await guestPage.evaluate(() => window.__privateCalls), 0); await guest.close();
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ visibleSessions: data.sessions.filter(session => !session.hidden).length, testedBlocks: visibleBlocks.length, interactiveBlocks: interactive.length, kinds, publicKeyScan: true, autosaveAndReload: true, serverGradingOnly: true, audioBlocks: audioCount, recordingUpload: true, studentPrint: true, teacherReadOnly: true, guestDraft: true, viewports: [320, 390, 1360] }));
  } finally {
    await browser.close();
    if (local) await new Promise(resolve => local.server.close(resolve));
  }
})().catch(error => { console.error(String(error.stack || error).slice(0, 3500)); process.exitCode = 1; });
