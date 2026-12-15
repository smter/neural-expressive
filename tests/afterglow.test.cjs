const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');

// Inspect the generated light in film coordinates, before the screen blend.
// Only the two layers covering the requested pixel need to be sampled.
function createCanvas() {
  const ctx = {
    layers: [],
    createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(image) { this.pixels = image.data; },
    drawImage(canvas, x, y, w = canvas.width, h = canvas.height) {
      this.layers.push({canvas, x, y, w, h});
    },
  };
  return {getContext: () => ctx};
}
const code = readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets/opening/afterglow.js'), 'utf8');
const model = runInNewContext(code + '\nAfterglow', {document:{createElement:createCanvas}, Math});
function render(frame, texture = true) {
  let layers = [];
  const target = {
    save() {}, restore() {},
    drawImage(light, x, y, w, h) {
      assert.equal(this.globalCompositeOperation, 'screen');
      assert.deepEqual([x,y,w,h], [0,0,1920,1080]);
      layers = light.getContext('2d').layers;
    },
  };
  model.createRenderer({getContext: () => target})(frame, texture);
  return (x, y, channel = 1) => {
    let value = 0;
    for (const layer of layers) {
      const {canvas, w, h} = layer;
      const u = (x/2-layer.x)/w, v = (y/2-layer.y)/h;
      if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
      const p = 4*(Math.floor(v*canvas.height)*canvas.width + Math.floor(u*canvas.width));
      const data = canvas.getContext('2d').pixels;
      value += (data[p+channel]-value)*data[p+3]/255;
    }
    return value;
  };
}

test('the cyan arc flashes after the dark beat and descends into the center', () => {
  assert.equal(render(133)(960,400,2), 0);
  const onset = render(134), peak = render(137), rest = render(150);
  assert.ok(onset(960,400,0) < 15 && onset(960,400) > 195);
  assert.ok(peak(960,490,0) > 210 && peak(960,490) > 245);
  assert.ok(peak(1260,460,2) > 40 && rest(1260,460,2) < 5);
  let previous = 0;
  for (const f of [134,135,136,137,138,140,143,150]) {
    const at = render(f, false);
    let sum = 0, weight = 0;
    for (let y = 240; y < 700; y += 2) {
      const light = Math.max(0, at(960,y)-120);
      sum += light*y;
      weight += light;
    }
    assert.ok(sum/weight > previous, `downward travel at F${f}`);
    previous = sum/weight;
  }
  assert.ok(previous > 530 && previous < 555);
});

test('the lower rim curves up at the sides and the reflection moves beneath it', () => {
  const early = render(150, false), end = render(model.last, false);
  assert.equal(model.last, 179);
  assert.ok(early(900,524) > early(900,554));
  assert.ok(early(960,524) < early(960,554));
  assert.ok(early(1080,496,2) > early(840,496,2));
  const middle = render(165, false);
  assert.ok(middle(960,588,2) > 54 && early(960,588,2) < 30);
  assert.ok(early(960,610,2) < 15 && end(960,610,2) > 50);
});

test('the local stipple develops and moves without touching the crown or distant field', () => {
  function detail(frame) {
    const on = render(frame), off = render(frame, false);
    assert.equal(on(960,420), off(960,420));
    assert.equal(on(440,540), off(440,540));
    const samples = [];
    for (let x = 902; x < 1000; x += 2) samples.push(on(x,540)-off(x,540));
    return samples;
  }
  const profile = detail(165);
  assert.ok(detail(141).every(v => v === 0));
  assert.ok(Math.max(...profile) > 10 && Math.min(...profile) < -6);
  assert.notDeepEqual(profile, detail(165.5));
  assert.notDeepEqual(profile, detail(179));
  assert.deepEqual(profile, detail(165));
});
