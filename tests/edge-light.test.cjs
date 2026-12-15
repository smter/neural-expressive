const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { resolve } = require('node:path');

// Capture the light alone, before it is added to the full-resolution points.
function render(frame) {
  let pixels;
  const ctx = {
    createImageData: (w, h) => ({data: new Uint8ClampedArray(w*h*4)}),
    putImageData: image => { pixels = image.data; },
  };
  const layer = {getContext: () => ctx};
  const document = {createElement: () => layer};
  const model = runInNewContext(code + '\nEdgeLight', {document, Math});
  const target = {
    save() {}, restore() {},
    drawImage(source, x, y, w, h) {
      assert.equal(source, layer);
      assert.equal(this.globalCompositeOperation, 'lighter');
      assert.deepEqual([x, y, w, h], [0, 0, 1920, 1080]);
    },
  };
  model.createRenderer({getContext: () => target})(frame);
  return (x, y) => {
    const p = (Math.floor(y * layer.height / 1080)*layer.width + Math.floor(x * layer.width / 1920))*4;
    return pixels.slice(p, p+3);
  };
}
const code = readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets/opening/edge-light.js'), 'utf8');

test('the floor splits into warm and cool shoulders before the sides light up', () => {
  const split = render(133);
  const left = split(700, 1050), right = split(1210, 1050);
  assert.ok(left[1] > 85 && left[0] > left[2]);
  assert.ok(right[1] > 85 && right[2] > right[0]);
  assert.ok(split(960, 1050)[1] < Math.min(left[1], right[1]));
  let red = 960, blue = 960;
  for (const frame of [133, 134, 134.5, 135, 136]) {
    const at = render(frame);
    let l = 0, r = 1919;
    for (let x = 0; x < 960; x += 12) {
      if (at(x, 1050)[0] > at(l, 1050)[0]) l = x;
      if (at(1919-x, 1050)[2] > at(r, 1050)[2]) r = 1919-x;
    }
    assert.ok(l < red && r > blue, `outward travel at F${frame}`);
    red = l;
    blue = r;
  }
  assert.ok(red < 160 && blue > 1750);
});

test('the blue bands span the corners and sides, then clear from below', () => {
  const start = render(136), rise = render(138), crest = render(140);
  const tail = render(144), top = render(148), end = render(149);
  for (const x of [9, 1910]) {
    assert.ok(start(x, 980)[2] > 65 && start(x, 540)[2] < 5);
    assert.ok(rise(x, 540)[2] > 45 && rise(x, 120)[2] < 5);
    assert.ok(crest(x, 540)[2] > 120 && crest(x, 980)[2] > 155);
    assert.ok(tail(x, 540)[2] > 100 && tail(x, 980)[2] < 55);
    assert.ok(top(x, 42)[2] > 10 && top(x, 540)[2] < 5);
    assert.equal(end(x, 42)[2], 0);
  }
  assert.ok(crest(145, 540)[2] < 5);
  assert.ok(crest(960, 540)[2] < 5);
});

test('the floor emerges from black before any reflected green impact', () => {
  const black = render(0), hold = render(50), landing = render(130);
  for (const x of [50, 966, 1860]) {
    assert.equal(Math.max(...black(x,1070)), 0);
    assert.ok(hold(x,1070)[2] > 0);
  }
  assert.ok(hold(50,1070)[2] < landing(50,1070)[2]);
  assert.ok(landing(966,1070)[1] < 10);
});
