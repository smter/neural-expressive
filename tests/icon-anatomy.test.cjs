const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const source = readFileSync(require.resolve('../skills/google-ai-era-design/assets/guide/anatomy.js'), 'utf8');
const {pose} = runInNewContext(source + '\nIconStudy');

test('the badge crop contains both sheets and stays centered through a diagonal drag', () => {
  for (let x=-56; x<=56; x+=2) for (let y=-48; y<=48; y+=2) {
    const p = pose(x,y);
    assert.ok(Math.abs(p.x)<=48 && Math.abs(p.y)<=40);
    assert.equal(p.left+p.size/2, p.x/2);
    assert.equal(p.top+p.size/2, p.y/2);
    for (const [cx,cy] of [[0,0],[p.x,p.y]]) {
      assert.ok(cx-18>=p.left+2 && cx+18<=p.left+p.size-2);
      assert.ok(cy-14>=p.top+2 && cy+14<=p.top+p.size-2);
    }
  }
});

test('contact follows rounded corners and full separation clears the widest feather', () => {
  assert.ok(pose(-10,-9).distance<0);
  assert.equal(pose(36,0).distance,0);
  assert.equal(pose(0,-28).distance,0);
  assert.ok(pose(35,27).distance>0);
  assert.ok(pose(29,22).distance<0);
  for (const side of [-48,48]) assert.ok(pose(side,0).distance>=4*3);
});

test('each icon fragment points to a unique local shape, paint or mask', () => {
  for (const file of ['guide/index.html', 'icon-sources.svg']) {
    const art = readFileSync(require.resolve('../skills/google-ai-era-design/assets/' + file), 'utf8');
    const ids = [...art.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, file);
    const refs = [...art.matchAll(/(?:href="|url\()#([\w-]+)/g)];
    assert.ok(refs.length > 0, file);
    for (const [, id] of refs) assert.ok(ids.includes(id), `${file} is missing #${id}`);
  }
});
