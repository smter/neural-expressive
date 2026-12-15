const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');
const code = readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets/opening/spark-flight.js'), 'utf8');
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

// Inspect the source layers in film coordinates, before compositing.
function layers() {
  const stack = [];
  const ctx = {
    save() {}, restore() {}, translate() {}, rotate() {},
    createImageData: (w,h) => ({data:new Uint8ClampedArray(w*h*4)}),
    putImageData(image) { this.data = image.data; },
    drawImage(layer, x, y, w = layer.width, h = layer.height) {
      const data = layer.getContext('2d').data;
      stack.push((u, v) => {
        const col = Math.floor((u-x)*layer.width/w);
        const row = Math.floor((v-y)*layer.height/h);
        const index = 4*(row*layer.width + col);
        return Array.from(data.subarray(index, index+3));
      });
    },
  };
  const createElement = () => {
    const target = {...ctx};
    return {getContext: () => target};
  };
  const {createRenderer} = runInNewContext(code + '\nSparkFlight', {Math, document:{createElement}});
  const draw = createRenderer(createElement());
  return frame => {
    stack.length = 0;
    draw(frame);
    return stack.at(-1);
  };
}

test('the yellow tip leads, the blue tip resolves and seeking back restores the reveal', () => {
  const draw = layers();
  assert.equal(draw(0), undefined);
  const first = draw(4);
  const yellow = first(913,540);
  assert.ok(yellow[0] > 150 && yellow[1] > 150 && yellow[2] < 100);
  assert.equal(first(1020,540)[2], 0);
  assert.ok(draw(30)(1020,540)[2] > 200);
  draw(126);
  assert.deepEqual(draw(4)(913,540), yellow);
});

test('the falling white core overlaps the field for two source frames, then clears', () => {
  const draw = layers();
  for (const [frame, y] of [[130,672], [131,841], [132,918]]) {
    const pixel = draw(frame);
    assert.ok(Math.min(...pixel(966,y)) > 195);
    assert.ok(pixel(900,y)[0] > pixel(900,y)[2]);
    assert.ok(pixel(1030,y)[2] > pixel(1030,y)[0]);
  }
  assert.equal(draw(133), undefined);
});
