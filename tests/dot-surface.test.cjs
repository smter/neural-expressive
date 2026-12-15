const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { resolve } = require('node:path');

const code = readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets/opening/dot-surface.js'), 'utf8');
const surface = runInNewContext(code + '\nDotSurface');
const points = surface.points();

test('F138 is a deterministic still in the native reference plane', () => {
  assert.equal(surface.width, 1920);
  assert.equal(surface.height, 1080);
  assert.deepEqual(surface.points(), points);
  assert.ok(points.every(Number.isFinite));
  assert.ok(points.length / 4 > 12000 && points.length / 4 < 14000);
});

// Same 160 px windows as the local study. The video detector sees integer pixel
// peaks. Geometry is continuous, so allow a few points to straddle each edge.
test('the brightest slope and densest rim occupy different regions', () => {
  const regions = [[880,580,144,12.73], [1490,430,167,12.04], [1720,660,202,9.90]];
  const gains = regions.map(([x,y,count,distance]) => {
    const patch = [];
    for (let i = 0; i < points.length; i += 4) {
      const [px,py,sigma,gain] = points.subarray(i,i+4);
      if (px >= x && px < x+160 && py >= y && py < y+160) patch.push({px,py,sigma,gain});
    }
    assert.ok(Math.abs(patch.length - count) <= 5, `count at ${x}, ${y}`);
    const nearest = patch.map(a => Math.min(...patch.map(b => a === b ? Infinity :
      Math.hypot(Math.floor(a.px)-Math.floor(b.px), Math.floor(a.py)-Math.floor(b.py)))));
    const median = nearest.sort((a,b) => a-b)[Math.floor(patch.length / 2)];
    assert.ok(Math.abs(median - distance) < 0.5, `spacing at ${x}, ${y}`);
    return patch.reduce((sum,p) => sum+p.gain,0) / patch.length;
  });
  assert.ok(gains[1] > gains[2] && gains[2] > gains[0] * 2);
});

const field = (frame, lit = true) => surface.points(frame, {crop: false, lit});

test('the fold moves through the same rows and relaxes behind the crest', () => {
  const rest = field(surface.last, false);
  const radii = [500, 900, 1250];
  const peaks = radii.map(() => ({frame: 0, distance: 0}));
  for (let frame = surface.first; frame <= surface.last; frame++) {
    const pose = field(frame, false);
    assert.equal(pose.length, rest.length);
    const distances = radii.map(() => 0);
    for (let i = 0; i < rest.length; i += 4) {
      const r = Math.hypot(rest[i] - 960, 1080 - rest[i+1]);
      const bin = radii.findIndex(radius => Math.abs(r - radius) < 35);
      if (bin !== -1) distances[bin] += Math.hypot(pose[i] - rest[i], pose[i+1] - rest[i+1]);
    }
    distances.forEach((distance, i) => {
      if (distance > peaks[i].distance) peaks[i] = {frame, distance};
    });
  }
  for (const [i, {frame, distance}] of peaks.entries()) {
    assert.ok(Math.abs(frame - [132, 135, 140][i]) <= 1, `crest at radius ${radii[i]} on F${frame}`);
    assert.ok(distance > 8000);
  }
});

test('subframes move individual dots, with the same paths in both lighting modes', () => {
  const a = field(137), b = field(138), mid = field(137.5), flat = field(137.5, false);
  let moving = 0;
  for (let i = 0; i < mid.length; i += 4) {
    if (Math.hypot(a[i] - b[i], a[i+1] - b[i+1]) > 2) moving++;
    for (const j of [i, i+1]) {
      assert.equal(mid[j], Math.fround((a[j] + b[j]) / 2));
      assert.equal(mid[j], flat[j]);
    }
    assert.equal(flat[i+2], flat[2]);
    assert.equal(flat[i+3], flat[3]);
  }
  assert.ok(moving > 5000);
  assert.deepEqual(surface.points(138), points);
});

test('the dark wake clears the lower edge before the upper corners', () => {
  const lower = [], upper = [];
  for (const frame of [131, 135, 141, 150, 165]) {
    const data = surface.points(frame);
    let bottom = 0, top = 0;
    for (let i = 0; i < data.length; i += 4) {
      const energy = data[i+2] ** 2 * data[i+3]; // Integral of a Gaussian up to a common factor.
      if (data[i+1] < 360) top += energy;
      if (data[i+1] > 720) bottom += energy;
    }
    lower.push(bottom);
    upper.push(top);
  }
  assert.ok(lower[0] > 100 * upper[0]);
  assert.ok(lower[1] > lower[2] && upper[1] < upper[2]);
  assert.ok(upper[3] > 4 * lower[3]);
  assert.equal(lower[4] + upper[4], 0);
  assert.deepEqual(field(130), field(131));
  assert.deepEqual(field(166), field(165));
});

test('unlit side folds rise almost vertically through the lower rows', () => {
  const rest = field(surface.last, false);
  // Track where inward displacement is concentrated, in the original grid.
  // A circular front would drift over 130 px between these two heights.
  function crest(pose, side, y) {
    let mass = 0, moment = 0;
    for (let i = 0; i < rest.length; i += 4) {
      const u = side * (rest[i] - surface.width / 2);
      if (u <= 0 || u > surface.width / 2 || Math.abs(rest[i+1] - y) > 48) continue;
      const weight = Math.max(0, side * (rest[i] - pose[i])) ** 4;
      mass += weight;
      moment += weight * u;
    }
    return moment / mass;
  }
  for (const frame of [134, 135, 136]) {
    const pose = field(frame, false);
    const [left, right] = [-1, 1].map(side => crest(pose, side, 1020) - crest(pose, side, 620));
    assert.ok(left > right && right > 0, `steeper right flank at F${frame}`);
    assert.ok(left < 80 && right < 65, `near-vertical creases at F${frame}`);
  }
});

test('the right highlight stays upright at F134 while the left foot sweeps out', () => {
  const pose = surface.points(134);
  function brightBand(side, y) {
    // Smooth dot energy over a narrow horizontal strip to locate the ridge.
    const bins = new Float64Array(70);
    for (let i = 0; i < pose.length; i += 4) {
      const u = side * (pose[i] - surface.width / 2);
      if (u <= 0 || Math.abs(pose[i+1] - y) > 50) continue;
      const energy = pose[i+2] ** 2 * pose[i+3];
      for (let j = 0; j < bins.length; j++) {
        bins[j] += energy * Math.exp(-0.5 * ((u - 250 - 8*j) / 42) ** 2);
      }
    }
    return 250 + 8 * bins.indexOf(Math.max(...bins));
  }
  const right = [500, 600, 720, 840, 960].map(y => brightBand(1, y));
  assert.ok(Math.min(...right) > 460 && Math.max(...right) < 575);
  assert.ok(Math.max(...right) - Math.min(...right) <= 48);
  assert.ok(brightBand(-1, 960) - brightBand(-1, 600) > 60);
});

test('the diamond has four distinct tips and preserves the light of the round spot', () => {
  // Use a real F138 point nearly centered on a pixel, away from neighboring marks.
  const document = {createElement: () => ({getContext: () => null})};
  const model = runInNewContext(code + '\nDotSurface', {document, Math});
  let pixels;
  const ctx = {
    createImageData: (w, h) => ({data: new Uint8ClampedArray(w * h * 4)}),
    putImageData: image => { pixels = image.data; },
  };
  const render = model.createRenderer({getContext: () => ctx});
  function patch(shape) {
    render(model.anchor, true, shape);
    const light = (x, y) => pixels[((255+y) * model.width + 415+x) * 4 + 2] - pixels[2];
    let total = 0;
    for (let y = -3; y <= 3; y++) {
      for (let x = -3; x <= 3; x++) total += light(x, y);
    }
    const axes = [light(-1, 0), light(1, 0), light(0, -1), light(0, 1)];
    const diagonals = [light(-1, -1), light(1, -1), light(-1, 1), light(1, 1)];
    return {axes, diagonals, total};
  }
  const diamond = patch(), round = patch('circle');
  assert.ok(Math.min(...diamond.axes) > 4 * Math.max(...diamond.diagonals));
  assert.ok(Math.min(...round.diagonals) > Math.max(...diamond.diagonals));
  assert.ok(Math.abs(diamond.total / round.total - 1) < 0.02);
  assert.deepEqual(patch('diamond'), diamond);
});

test('portrait sampling preserves the stagger and never changes the stored wave', () => {
  const original = surface.points(138, {crop:false});
  const narrow = surface.points(138, {crop:false, stretch:4});
  assert.ok(narrow.length < original.length * 0.27 && narrow.length > original.length * 0.23);
  assert.ok(narrow.every(Number.isFinite));
  const columns = [];
  const rest = surface.points(165, {crop:false, stretch:4});
  for (let i = 0; i < rest.length; i += 4) {
    if (rest[i] > 215 && rest[i] < 265 && rest[i+1] < 0) columns.push(rest[i]);
  }
  assert.ok(columns.length > 6);
  closeEnough(columns[1] - columns[0], 18.5);
  closeEnough(columns[3] - columns[0], 9.25);
  assert.deepEqual(original, surface.points(138, {crop:false}));
  function closeEnough(a, b) { assert.ok(Math.abs(a - b) < 0.001, `${a} vs ${b}`); }
});
