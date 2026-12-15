const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const source = readFileSync(require.resolve('../skills/google-ai-era-design/assets/guide/revision.js'), 'utf8');
const {create} = runInNewContext(source + '\nCaptionStudy');

test('a draft preview cannot change the exported captions or their target', () => {
  const cut = create('en');
  const initial = cut.exportSrt();
  cut.begin();
  cut.type('The lake held every star.');
  cut.select('trail');
  assert.equal(cut.cue.id, 'lake');
  assert.equal(cut.caption, 'The lake held every star.');
  cut.compare(false);
  assert.equal(cut.caption, 'The lake went quiet.');
  assert.equal(cut.canApply, false);
  cut.apply();
  assert.equal(cut.version, 1);
  cut.compare(true);
  assert.equal(cut.exportSrt(), initial);
  cut.cancel();
  assert.equal(cut.version, 1);
  assert.equal(cut.caption, 'The lake went quiet.');
  assert.equal(cut.exportSrt(), initial);
});

test('only the chosen cue changes, undo returns to it and a replacement gets its own version', () => {
  const cut = create('zh');
  const before = cut.exportSrt();
  cut.select('sky');
  cut.begin();
  cut.type('远处的天空，\n泛起了绿光。');
  cut.apply();
  assert.equal(cut.version, 2);
  assert.equal(cut.exportSrt(), before.replace('这时，天空泛起了绿光。', '远处的天空， 泛起了绿光。'));
  assert.match(cut.exportSrt(), /00:00:08,000 --> 00:00:12,000/);
  cut.select('trail');
  cut.undo();
  assert.equal(cut.cue.id, 'sky');
  assert.equal(cut.exportSrt(), before);
  cut.begin();
  cut.type('天亮了。');
  cut.apply();
  assert.equal(cut.version, 3);
  assert.equal(create('zh').exportSrt(), before);
});

test('empty or unchanged captions cannot displace the current version', () => {
  const cut = create('en');
  for (const text of ['   ', '  The lake went quiet.  ']) {
    cut.begin();
    cut.type(text);
    assert.equal(cut.canApply, false);
    cut.apply();
    assert.equal(cut.version, 1);
    assert(cut.editing);
    cut.cancel();
  }
});
