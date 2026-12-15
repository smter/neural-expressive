const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');

const source = readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets/opening/opening.js'), 'utf8');
const plane = {width:1920, height:1080};
const opening = runInNewContext(source + '\nOpening', {DotSurface:plane});
const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} vs ${b}`);

test('the spark keeps its aspect and the bright rim lands on the measured form', () => {
  for (const [width, height, top, size] of [[390,844,260,289], [1440,900,291,614], [1080,420,214,480]]) {
    const form = {left:(width-size)/2, top, width:size, height:Math.max(56, size*0.168)};
    const at = frame => opening.projection(frame, {width,height}, form);
    const scaleX = width/plane.width, scaleY = height/plane.height;
    const first = at(0);
    close(first.scaleX * scaleX, first.scaleY * scaleY);
    close(first.stretch, Math.max(1, scaleY/scaleX));
    assert.deepEqual(first, at(opening.start));
    const final = at(opening.interactive);
    close(final.x * scaleX, form.left + form.width*0.32);
    close(final.y * scaleY, top);
    close(final.scaleX * 109 * scaleX, size*0.26);
    assert.ok(final.scaleY > 0 && final.scaleY < 0.15);
    for (let f = opening.start; f < opening.interactive; f += 0.5) {
      const next = at(f+0.5), now = at(f);
      assert.ok(Math.abs(next.y-final.y) <= Math.abs(now.y-final.y));
      assert.ok(next.scaleY <= now.scaleY);
    }
  }
});

test('the seam, plus and hint become visible before the surrounding page', () => {
  const at = opening.reveal;
  assert.equal(at(176).film > 0 && at(176).light > 0, true);
  assert.ok(at(183).plus > 0 && at(183).text === 0);
  assert.ok(at(188).text > 0 && at(188).page === 0);
  assert.equal(at(opening.interactive).film, 0);
  assert.deepEqual({...at(opening.end)}, {film:0, controls:0, light:1, plus:1, text:1, page:1});
  for (let f = 0; f <= opening.end; f += 0.5) {
    const now = at(f), next = at(f+0.5);
    for (const key of Object.keys(now)) {
      assert.ok(now[key] >= 0 && now[key] <= 1);
      assert.ok(['film','controls'].includes(key) ? next[key] <= now[key] : next[key] >= now[key]);
    }
  }
});
