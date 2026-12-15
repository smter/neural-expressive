const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');

const source = file => readFileSync(resolve(__dirname, '..', file), 'utf8');
const energy = source('skills/google-ai-era-design/assets/energy.js');
const {create, rimPoint} = runInNewContext(energy + '\n' + source('skills/google-ai-era-design/assets/prompt-motion.js') + '\n({...PromptMotion, rimPoint: Energy.rimPoint})');

test('focus picks up the current moving edge and finishes before the field settles', () => {
  const m = create();
  const atFocus = m.sample(500);
  assert.ok(atFocus.head > m.sample(0).head);
  m.cue('focus', 500, 0);
  assert.equal(m.sample(500).head, atFocus.head);
  assert.equal(m.sample(500).span, atFocus.span);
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
  assert.equal(m.sample(100).alpha, 0);
  const early = m.sample(100 + 1080 * 0.05);
  const late = m.sample(100 + 1080 * 0.96);
  const blueLead = pose => pose.head - pose.span * 0.1;
  assert.ok(late.alpha > 0.6);
  assert.ok(blueLead(late) - blueLead(early) > 0.89);
  assert.ok(blueLead(late) > 0.98);
  assert.ok(early.span < late.span && late.span < 0.6);
  assert.ok(m.sample(560).alpha > 0);
  assert.equal(m.sample(1180).active, false);
  assert.equal(m.sample(1180).alpha, 0);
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
    assert.ok(pose.hue > 0 && pose.hue < 0.2);
    assert.deepEqual(pose, m.sample(time + 2500));
  }
});


test('idle light travels a complete lap and reduced motion keeps a static seam', () => {
  const m = create();
  m.cue('idle', 0);
  const rest = m.sample(0);
  assert.ok(rest.active && rest.alpha > 0);
  assert.ok(Math.abs(m.sample(8800).head - rest.head - 1) < 1e-12);
  assert.deepEqual(m.sample(0, true), m.sample(8800, true));
  assert.equal(m.sample(2600, true).active, false);
  assert.equal(m.sample(2600, true).alpha, 1);
});

test('the rim travels at constant speed across both joins and both bends', () => {
  for (const [w, h] of [[614, 129], [288, 64], [940, 160]]) {
    const step = (2 * (w - h) + Math.PI * h) / 2048;
    let [x, y] = rimPoint(w, h, -0.25);
    for (let i = 1; i <= 2048; i++) {
      const [a, b] = rimPoint(w, h, i / 2048 - 0.25);
      const d = Math.hypot(a - x, b - y);
      assert.ok(Math.abs(d - step) < 0.0001);
      assert.ok(Math.abs(Math.hypot(Math.max(0, Math.abs(a) - (w - h) / 2), b) - h / 2) < 1e-6);
      x = a;
      y = b;
    }
  }
});

test('the first moving frame keeps the revealed blue stop in place even on replay', () => {
  const m = create();
  m.cue('send', 500);
  m.cue('hold', 800);
  const held = m.sample(7300, true);
  m.cue('idle', 7300);
  const start = m.sample(7300);
  for (const key of ['head', 'span', 'alpha']) assert.equal(start[key], held[key]);
  for (const [w, h] of [[720, 121], [288, 60]]) {
    const [x, y] = rimPoint(w, h, start.head - start.span * 0.1);
    assert.ok(Math.abs(0.5 + x / w - 0.32) < 0.03);
    assert.equal(y, -h / 2);
  }
  assert.ok(m.sample(7317).head - start.head < 0.0001);
  assert.ok(m.sample(7700).head - start.head > 0.02);
});

test('an interrupted opening and an early blur inherit the rendered rim', () => {
  for (const action of ['idle', 'focus']) {
    const m = create();
    m.cue('hold', 172);
    const still = m.sample(172);
    assert.equal(still.active, false);
    assert.equal(m.sample(7031).head, still.head);
    m.cue(action, 7031);
    for (const k of ['head','span','alpha']) assert.equal(m.sample(7031)[k], still[k]);
    if (action === 'focus') {
      const before = m.sample(7542);
      m.cue('idle', 7542);
      for (const k of ['head','span','alpha']) assert.equal(m.sample(7542)[k], before[k]);
    }
  }
});

test('a tour submission retains the idle edge while the send trace grows', () => {
  const m = create();
  const idle = m.sample(1200);
  m.cue('send',1200,20);
  const outgoing = m.sample(1200).outgoing;
  assert.equal(outgoing.head,idle.head);
  assert.equal(outgoing.alpha,idle.alpha);
  assert.ok(m.sample(1350).outgoing.alpha < idle.alpha);
  assert.equal(m.sample(1500).outgoing,undefined);
});
