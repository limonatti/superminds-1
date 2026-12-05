const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const root = path.resolve(__dirname, '..');
const courseRoot = path.join(root, 'focus-3-active-teach');
const script = fs.readFileSync(path.join(courseRoot, 'assets/course.js'), 'utf8');
const html = fs.readFileSync(path.join(courseRoot, 'index.html'), 'utf8');
const assetHash = crypto.createHash('md5').update(script).digest('hex').slice(0, 8);
assert.ok(html.includes(`assets/course.js?v=${assetHash}`), 'page cache key must match the current course data asset');
const course = JSON.parse(script.slice(script.indexOf('=') + 1).trim().replace(/;$/, ''));
const page = course.pages.find((item) => item.id === 'sb-5');
const expected = new Map([
  ['sb-5-3', []],
  ['sb-5-4', []],
  ['sb-5-5', ['1.02']],
  ['sb-5-6', []],
  ['sb-5-7', ['1.03']],
  ['sb-5-8', []],
  ['sb-5-9', ['1.04']],
  ['sb-5-10', []],
  ['sb-5-11', []],
]);

assert.deepEqual(page.tracks, ['1.02', '1.03', '1.04']);
for (const [id, tracks] of expected) {
  const exercise = page.exercises.find((item) => item.id === id);
  assert.ok(exercise, `${id} exists on page 5`);
  assert.deepEqual(exercise.audioTracks, tracks, `${id} only exposes its own source track`);
  assert.deepEqual(exercise.audioTracks || page.tracks, tracks, `${id} player resolves the exercise-level track list`);
}
for (const track of ['1.02', '1.03', '1.04']) {
  const file = path.join(courseRoot, 'media', `sb-${track}.mp3`);
  assert.ok(fs.statSync(file).size > 0, `${track} source recording is present`);
}
console.log('PASS Focus 3 SB p.5: exact audio association for exercises 3–11; all three original recordings are present.');
