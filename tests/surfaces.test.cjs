const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');
const asset = file => readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets', file), 'utf8');
const S = runInNewContext(asset('energy.js') + '\n' + asset('surfaces.js') + '\nSurfaces');

test('the blue fill crosses before the light reaches the right cap and returns along the bottom', () => {
  const pose = S.generationPose;
  assert.ok(pose(776).fill < 0.6 && pose(783).fill > 1);
  assert.equal(pose(783).light, 1);
  assert.equal(pose(804).turn, 1);
  assert.ok(pose(823).turn - pose(774).turn >= 1);
  for (let f = 770; f < 835; f++) assert.ok(pose(f + 1).turn >= pose(f).turn);
  assert.equal(pose(835).light, 0);
});
