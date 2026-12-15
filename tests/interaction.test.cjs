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

test('voice light closes the measured perimeter at constant speed on narrow and wide controls', () => {
  for (const [w,h] of [[264,99],[720,202]]) {
    const r = w*.072, step = (2*(w+h-4*r)+2*Math.PI*r)/2048;
    let [x,y] = I.voicePoint(w,h,r,0);
    for (let i=1;i<=2048;i++) {
      const [u,v] = I.voicePoint(w,h,r,i/2048);
      assert.ok(Math.abs(Math.hypot(x-u,y-v)-step)<.0001);
      [x,y] = [u,v];
    }
    assert.deepEqual([x,y], [...I.voicePoint(w,h,r,0)]);
  }
});

test('the film lasso, taps and hand-drawn regions pick distinct photo details', () => {
  const pick = points => I.photoSelection(points,720,960).subject;
  assert.equal(pick(I.lasso(1915,720,960)), 'aurora');
  for (const [x,y,key] of [[350,828,'hiker'],[625,455,'trees'],[180,701,'lake'],[473,132,'sky']]) {
    assert.equal(pick([{x,y}]),key);
    assert.equal(pick([{x:x-48,y},{x,y:y-52},{x:x+48,y},{x,y:y+52}]),key);
  }
});

test('the portable close and submit symbols match the live composer at its native view box', () => {
  const {paths} = runInNewContext(asset('material-glyphs.js') + '\nMaterialGlyphs');
  const html = readFileSync(resolve(__dirname, '../index.html'), 'utf8');
  for (const [name, id] of [['close', 'amc-collapse'], ['arrow_upward', 'amc-send']]) {
    const button = html.split(`id="${id}"`)[1].split('</button>')[0];
    assert.match(button, /viewBox="0 -960 960 960"/);
    assert.equal(button.match(/<path d="([^"]+)"/)[1], paths[name]);
  }
});
