const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {runInNewContext} = require('node:vm');

const dir = resolve(__dirname, '../examples/soundscape');
const source = readFileSync(resolve(dir, 'scenes.js'), 'utf8');
const {defaults, match, pictures} = runInNewContext(`${source}\n({defaults, match, pictures})`);
const tracks = text => Array.from(match(text).parts, part => part.id);

test('each starting mix has local artwork and its own editable levels', () => {
  const scenes = defaults();
  assert.equal(scenes.length, 6);
  assert.equal(scenes.length, pictures.length);
  for (const scene of scenes) {
    const image = readFileSync(resolve(dir, pictures[scene.pic]));
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    scene.parts[0].level = 0;
  }
  assert.ok(defaults().every(scene => scene.parts[0].level > 0));
});

test('the guide prompt creates separate train, rain and piano controls', () => {
  assert.deepEqual(tracks('夜行列车、细雨和钢琴'), ['train', 'rain', 'piano']);
  const parts = match('night train, rain 30%, piano').parts;
  assert.deepEqual(Array.from(parts, p => [p.id, p.level]), [['train', 63], ['rain', 30], ['piano', 42]]);
  assert.deepEqual(tracks('only train'), ['train']);
});

test('excluded sounds stay out of presets, requests keep their order and stop at four', () => {
  assert.ok(!tracks('雨声，不要雷声').includes('thunder'));
  assert.ok(!tracks('wind without rain').includes('rain'));
  assert.deepEqual(tracks('列车、钢琴、鸟鸣、溪流、雷声'), ['train', 'piano', 'bird', 'brook']);
  assert.equal(match('xyz'), null);
});
