// Build the two shareable pages from the same sources used by the checkout.
const {mkdirSync, readFileSync, readdirSync, writeFileSync} = require('node:fs');
const {resolve, extname, basename} = require('node:path');

const root = resolve(__dirname, '..');
const assets = resolve(root, 'skills/google-ai-era-design/assets');
const read = file => readFileSync(file, 'utf8');
const image = file => `data:image/${extname(file).slice(1)};base64,${readFileSync(file, 'base64')}`;

// These pages use classic scripts, one stylesheet and quoted local WebP paths.
// Keep script order intact so the example uses the skill's own motion renderers.
function inlinePage(dir) {
  return read(resolve(dir, 'index.html'))
    .replace(/<link rel="stylesheet" href="([^"]+)"\s*\/?>/g,
      (_, path) => `<style>\n${read(resolve(dir, path))}</style>`)
    .replace(/<script src="([^"]+)"><\/script>/g,
      (_, path) => `<script>\n${read(resolve(dir, path))}\n</script>`)
    .replace(/(['"])((?:\.\.\/|images\/)[\w-]+\.webp)\1/g,
      (_, quote, path) => quote + image(resolve(dir, path)) + quote);
}

function buildGuide() {
  const images = {};
  for (const file of readdirSync(assets).sort()) {
    if (/^\d\d-.*\.png$/.test(file)) images[basename(file, '.png')] = image(resolve(assets, file));
  }
  const players = {
    opening: inlinePage(resolve(assets, 'opening')),
    studies: inlinePage(resolve(assets, 'studies')),
  };
  // A player contains its own closing script tags. Escape them for the outer document.
  const data = JSON.stringify({images, players}).replaceAll('<', '\\u003c');
  const license = read(resolve(assets, 'MATERIAL-LICENSE.txt'));
  return inlinePage(resolve(assets, 'guide')).replace('</head>', () =>
    `<!-- Material Symbols Rounded by Google, Apache License 2.0\n${license}\n-->\n` +
    `<script type="application/json" id="guide-data">${data}</script>\n</head>`);
}

function buildStudio() {
  return inlinePage(resolve(root, 'examples/soundscape'));
}

if (require.main === module) {
  const out = resolve(root, 'tmp/standalone');
  mkdirSync(out, {recursive: true});
  for (const [name, build] of [['Neural-Expressive-Visual-Guide.html', buildGuide], ['Studio.html', buildStudio]]) {
    const file = resolve(out, name);
    writeFileSync(file, build());
    console.log(file);
  }
}

module.exports = {buildGuide, buildStudio};
