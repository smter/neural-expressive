const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');
const code = readFileSync(resolve(__dirname, '../spark-flight.js'), 'utf8');
const {pose} = runInNewContext(code + '\nSparkFlight', {Math});

test('the hold gives way to a slight squeeze and a slow reversal', () => {
  assert.deepEqual(pose(0), pose(78));
  assert.equal(pose(78).y, 540);
  assert.equal(pose(98).y, 625);
  assert.ok(pose(98).radius < pose(78).radius);
  assert.ok(pose(98).y - pose(99).y < 3);
  assert.equal(pose(103).y - pose(104).y, 95);
});

test('intermediate samples preserve the extrema and the unwrapped blue tip angle', () => {
  let previous = pose(78);
  for (let f = 78.125; f <= 132; f += 0.125) {
    const p = pose(f);
    assert.ok(f <= 98 || f > 112 ? p.y > previous.y : p.y < previous.y);
    assert.ok(p.angle >= previous.angle);
    if (f > 110 && f <= 120) assert.ok(p.angle > previous.angle);
    previous = p;
  }
  assert.equal(pose(112).angle, 190);
  assert.equal(pose(112).y, 130.5);
});

test('a slower fall can have a longer exposure than the launch', () => {
  assert.ok(pose(125).y - pose(124).y < pose(103).y - pose(104).y);
  assert.ok(pose(125).exposure > 5*pose(104).exposure);
  assert.equal(pose(112).exposure, 0);
});
