const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const {Script, runInNewContext} = require('node:vm');
const {buildGuide, buildStudio} = require('../scripts/build-standalone.cjs');

const assets = resolve(__dirname, '../skills/google-ai-era-design/assets');
function checkInline(html) {
  assert.ok(!/<script\b[^>]*\bsrc=|<link\b[^>]*stylesheet|<img\b[^>]*\bsrc="(?!data:)/i.test(html));
  assert.ok(!/["'][^"'\s]+\.webp["']/.test(html), 'a local image path escaped the bundle');
  for (const [, js] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Script(js);
}

test('the offline guide embeds every board, both frame players and the icon license', () => {
  const html = buildGuide();
  checkInline(html);
  const [, data] = html.match(/<script type="application\/json" id="guide-data">([^<]+)<\/script>/);
  const {images, players} = JSON.parse(data);
  const boards = runInNewContext(readFileSync(resolve(assets, 'guide/boards.js'), 'utf8') + '\nboards');
  assert.deepEqual(Object.keys(images).sort(), Array.from(boards, row => row[0]).sort());
  for (const [id, url] of Object.entries(images)) {
    assert.ok(url === 'data:image/png;base64,' + readFileSync(resolve(assets, id + '.png'), 'base64'), id);
  }
  for (const name of ['opening', 'studies']) {
    checkInline(players[name]);
    assert.ok(players[name].includes('id="seek"'));
    assert.ok(players[name].includes('location.hash'));
  }
  assert.ok(html.includes(readFileSync(resolve(assets, 'MATERIAL-LICENSE.txt'), 'utf8')));
});

test('the offline studio embeds its own artwork and the shared motion scripts', () => {
  const html = buildStudio();
  checkInline(html);
  assert.equal(html.match(/data:image\/webp;base64,/g).length, 6);
  for (const file of ['energy.js', 'prompt-motion.js', 'ambient-field.js']) {
    assert.ok(html.includes(readFileSync(resolve(assets, file), 'utf8')), file);
  }
});
