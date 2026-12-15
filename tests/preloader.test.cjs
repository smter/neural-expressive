const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');

// Record the order of layers separately from their pixel tests. This also
// checks that a seek to the finishing pose can skip the opening texture.
function preview() {
  const calls = [];
  const layer = name => ({createRenderer() {
    return (...args) => {
      if (args.at(-1) === undefined) args.pop();
      calls.push([name, ...args]);
    };
  }});
  const code = readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets/opening/preloader.js'), 'utf8');
  const scene = runInNewContext(code + '\nPreloader', {
    DotSurface: {...layer('field'), first:131, width:1920, height:1080},
    EdgeLight: layer('edges'), SparkFlight: layer('spark'),
    Afterglow: {...layer('glow'), last:179},
  });
  const ctx = {
    save() {}, restore() {},
    translate(...args) { calls.push(['translate', ...args]); },
    scale(...args) { calls.push(['scale', ...args]); },
    fillRect(...rect) { calls.push(['background', this.globalAlpha, ...rect]); },
  };
  const draw = scene.createRenderer({getContext: () => ctx});
  return (frame, options) => {
    calls.length = 0;
    draw(frame, options);
    return calls.slice();
  };
}

test('the base is opaque before contact and fades into the field between F130 and F131', () => {
  const draw = preview();
  assert.deepEqual(draw(130)[0], ['background', 1, 0, 0, 1920, 1080]);
  assert.deepEqual(draw(130.5).slice(0,2), [
    ['field', 130.5, true, 'diamond'], ['background', 0.5, 0, 0, 1920, 1080],
  ]);
  assert.deepEqual(draw(131), [
    ['field', 131, true, 'diamond'], ['edges', 131], ['spark', 131], ['glow', 131],
  ]);
  assert.ok(draw(132).some(([layer]) => layer === 'spark'));
  assert.ok(!draw(133).some(([layer]) => layer === 'spark'));
});

test('the isolated surface omits the emitter and keeps independent control of each layer', () => {
  const draw = preview();
  const options = {mode:'impact', lit:false, shape:'circle', showEdges:false, showGlow:false};
  assert.deepEqual(draw(0, options), [['field', 131, false, 'circle']]);
  assert.deepEqual(draw(132, options), [['field', 132, false, 'circle']]);
  assert.deepEqual(draw(180, options), [['field', 179, false, 'circle']]);
  const pose = draw(138);
  draw(4);
  assert.deepEqual(draw(138, {mode:'impact'}), pose);
});

test('the viewport transform moves the emitter without moving the impact floor', () => {
  const draw = preview();
  const projection = {stretch:4, x:960, y:539, scaleX:4, scaleY:1, rim:539};
  assert.deepEqual(draw(131, {projection}), [
    ['field', 131, true, 'diamond', 4], ['edges', 131],
    ['translate', 960, 539], ['scale', 4, 1], ['translate', -960, -539],
    ['spark', 131], ['glow', 131],
  ]);
});
