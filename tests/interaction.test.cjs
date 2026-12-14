const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {runInNewContext} = require('node:vm');
const asset = name => readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets', name), 'utf8');
const I = runInNewContext(`${asset('energy.js')}\n${asset('interaction.js')}\nInteraction`);

test('voice starts on the right, carries four dashes, settles before looping', () => {
  const bars = f => Array.from({length:26}, (_,i) => I.amplitude(f,i));
  assert.deepEqual(bars(1786), bars(1878));
  assert.deepEqual(bars(1807).slice(10,14), [6.6,6.6,6.6,6.6]);
  const peak = f => bars(f).indexOf(Math.max(...bars(f)));
  assert.deepEqual([1794,1807,1829,1852].map(peak), [21,18,14,9]);
});

test('the lasso crosses the top and stops with an open gap at the lower left', () => {
  const points = I.lasso(1914,1000,1000);
  assert.equal(points[0].x,550);
  assert.equal(points.at(-1).x,448);
  assert.equal(Math.min(...points.map(p=>p.y)) < 74,true);
  for (let f=1879; f<=1914; f++) {
    const tip = I.lasso(f,1000,1000).at(-1);
    assert.ok(tip.x>80 && tip.x<820 && tip.y>65 && tip.y<630);
  }
});

test('the final cut sequence and mark inspector cover the same 17 shapes', () => {
  const marks = runInNewContext(`${asset('energy.js')}\n${asset('marks.js')}\nMarks`);
  const score = runInNewContext(`${asset('studies/score.js')}\nFilmScore`);
  const names = new Set(score.find(row=>row.start===2573).cues.map(([,name])=>name));
  assert.equal(names.size,17);
  assert.deepEqual(new Set(Object.keys(marks.notes)),names);
});
