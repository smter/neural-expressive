const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {runInNewContext} = require('node:vm');

const asset = name => readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets', name), 'utf8');
class Band {
  points = [];
  moveTo(x, y) { this.points.push([x, y]); }
  quadraticCurveTo() {}
}
const field = runInNewContext(`${asset('energy.js')}\n${asset('ambient-field.js')}\nAmbientField`, {Path2D: Band});

function capture() {
  const paint = field.create();
  return (seconds, width = 1440, height = 900) => {
    const bands = [];
    const ctx = {
      save() {}, restore() {}, globalAlpha: 1,
      createLinearGradient() { return {addColorStop() {}}; },
      fill(path) { bands.push(path.points); },
    };
    paint(ctx, width, height, seconds);
    return bands;
  };
}

test('ambient folds travel between poses and wrap without resetting their lattice', () => {
  const frame = capture();
  const start = frame(0);
  assert.ok(start.flat().length > 1000);
  assert.notDeepEqual(frame(2), start);
  assert.deepEqual(frame(field.period), start);
  assert.deepEqual(frame(field.period + .5), frame(.5));
  frame(1, 390, 844);
  assert.deepEqual(frame(0), start);
});

test('portrait crests remain visible around the phone and spare the title', () => {
  const frame = capture();
  for (let t = 0; t < field.period; t += 3) {
    const bright = frame(t, 390, 844).slice(10).flat();
    assert.ok(bright.some(([x,y]) => (x < 45 || x > 345) && y < 190));
    assert.ok(!bright.some(([x,y]) => x > 100 && x < 290 && y < 80));
  }
});
