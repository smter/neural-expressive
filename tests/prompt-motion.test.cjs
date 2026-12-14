const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');

const source = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const energy = source('skills/google-ai-era-design/assets/energy.js');
const {create} = runInNewContext(energy + '\n' + source('prompt-motion.js') + '\nPromptMotion');

test('the focus trace continues from the left bend and finishes before the field settles', () => {
  const m = create();
  assert.equal(m.sample(0).active, false);
  m.cue('focus', 500, 0);
  assert.equal(m.sample(500).frame, 157);
  assert.ok(m.sample(790).alpha > 0);
  assert.equal(m.sample(1360).alpha, 0);
  assert.equal(m.sample(1360).active, true);
  assert.equal(m.sample(1620).active, false);
  assert.deepEqual(m.sample(1620), m.sample(30000));
});

test('typing during focus or a prior edit carries the current pose and keeps one trace', () => {
  const m = create();
  m.cue('focus', 0, 0);
  for (let length = 1; length <= 24; length++) {
    const time = 40 * length;
    const before = m.sample(time);
    m.cue('edit', time, length);
    assert.deepEqual(m.sample(time), before);
    assert.ok(m.sample(time + 20).phase > before.phase);
    assert.ok(m.sample(time + 20).hue >= before.hue);
  }
  const rest = m.sample(1480);
  assert.equal(rest.active, false);
  assert.equal(rest.hue, 1);
  assert.equal(rest.lift, 0);
  assert.equal(rest.alpha, 0);
  m.cue('edit', 2000, 0);
  assert.equal(m.sample(2520).hue, 0);
  assert.ok(m.sample(2520).phase > rest.phase);
});

test('send travels once from the right and cancel removes the trace immediately', () => {
  const m = create();
  m.cue('send', 100, 12);
  assert.equal(m.sample(100).frame, 54);
  assert.ok(m.sample(560).alpha > 0);
  assert.equal(m.sample(1180).active, false);
  assert.equal(m.sample(1180).frame, 261);
  m.cue('send', 2400, 12);
  const mid = m.sample(2800);
  m.cue('settle', 2800, 12);
  assert.equal(m.sample(2800).phase, mid.phase);
  assert.equal(m.sample(2800).alpha, 0);
  assert.equal(m.sample(3250).active, false);
});

test('reduced motion paints the final pose on each interaction without a loop', () => {
  const m = create();
  for (const [i, kind] of ['focus', 'edit', 'send', 'settle'].entries()) {
    const time = i * 100;
    m.cue(kind, time, 8);
    const pose = m.sample(time, true);
    assert.equal(pose.active, false);
    assert.equal(pose.lift, 0);
    assert.equal(pose.alpha, 0);
    assert.equal(pose.hue, 8 / 22);
    assert.deepEqual(pose, m.sample(time + 2500));
  }
});
