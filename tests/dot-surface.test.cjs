const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');
const { resolve } = require('node:path');

const code = readFileSync(resolve(__dirname, '../dot-surface.js'), 'utf8');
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
