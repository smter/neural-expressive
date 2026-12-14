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
