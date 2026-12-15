const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync, existsSync, readdirSync} = require('node:fs');
const {resolve, dirname} = require('node:path');
const {runInNewContext} = require('node:vm');

const root = resolve(__dirname, '..');
const skill = resolve(root, 'skills/google-ai-era-design');
const source = file => readFileSync(resolve(skill, 'assets', file), 'utf8');
const {Energy, FilmScore} = runInNewContext(
  `${source('energy.js')}\n${source('studies/score.js')}\n({Energy, FilmScore})`
);

test('the edit covers frames 0–3000 once, with increasing cues inside each chapter', () => {
  assert.equal(FilmScore.length, 16);
  assert.equal(FilmScore.flatMap(s => s.cues).length, 136);
  let next = 0;
  for (const {start, end, cues} of FilmScore) {
    assert.equal(start, next);
    assert.equal(cues[0][0], start);
    for (const [at, label] of cues) {
      assert.ok(Number.isInteger(at) && at >= next && at <= end && label.length);
      next = at + 1;
    }
    next = end + 1;
  }
  assert.equal(next, 3001);
  assert.equal(FilmScore.at(-1).cues.at(-1)[0], 2940);
});

test('icon relay accelerates, then holds thirteen icons for five frames each', () => {
  const starts = Array.from(FilmScore[14].cues, ([at]) => at);
  const durations = starts.map((at, i) => (starts[i+1] ?? 2780) - at);
  assert.deepEqual(durations, [15,33,26,19,13,11,10,8,7,...Array(13).fill(5)]);
});

test('the ring leads the first satellite by 17 frames', () => {
  function satellites(f) {
    const dots = [];
    const ctx = {
      save() {}, restore() {}, translate() {}, scale() {}, stroke() {}, beginPath() {},
      createConicGradient() { return {addColorStop() {}}; },
      arc(x, y, r) { assert.ok(r > 0); if (x || y) dots.push([x, y, this.fillStyle]); },
      fill() {},
    };
    Energy.orbit(ctx, 0, 0, f);
    return dots;
  }
  for (let f = 390; f < 407; f++) assert.equal(satellites(f).length, 0);
  const first = satellites(407);
  assert.equal(first.length, 1);
  assert.equal(first[0][2], '#3186ff');
  assert.ok(first[0][1] < 0);
  assert.equal(satellites(409).length, 2);
  assert.equal(satellites(430).length, 12);
});

test('capsule recoils while the focus spread keeps growing', () => {
  for (const [frame, w, h] of [[1284,220,220],[1290,546,312],[1317,962,450],[1325,872,409],[1349,944,440]]) {
    const {width, height} = Energy.focusPose(frame);
    assert.deepEqual([width, height], [w, h]);
  }
  assert.equal(Energy.focusPose(1328).spread, 34);
  assert.equal(Energy.focusPose(1349).spread, 68);
  for (let f = 1318; f <= 1349; f++) assert.ok(Energy.focusPose(f).spread >= Energy.focusPose(f-1).spread);
});

test('each sparkle is a closed shape with four concave edges', () => {
  const points = [];
  Energy.spark({moveTo: (...p) => points.push(p), quadraticCurveTo: (...p) => points.push(p)}, 0, 0, 10);
  assert.equal(points.length, 5);
  assert.deepEqual(points[0], points[4].slice(2));
  for (const [x,y] of points.slice(1)) assert.ok(Math.abs(x)+Math.abs(y) < 10);
});

test('the skill is portable and its references and offline player resolve locally', () => {
  const refs = resolve(skill, 'references');
  const docs = [resolve(skill, 'SKILL.md'), ...readdirSync(refs).map(name => resolve(refs, name))];
  const players = ['studies', 'opening', 'guide'].map(name => resolve(skill, 'assets', name, 'index.html'));
  for (const doc of [...docs, ...players]) {
    const player = players.includes(doc);
    const text = readFileSync(doc, 'utf8');
    const pattern = player ? /(?:href|src)="([^"]+)"/g : /\]\(([^)]+)\)/g;
    for (const [, link] of text.matchAll(pattern)) {
      if (!player && link.startsWith('https://')) continue;
      const path = resolve(dirname(doc), link.split('#')[0]);
      assert.ok(path.startsWith(skill + require('node:path').sep) && existsSync(path), link);
    }
  }
});

test('each numbered board is reachable in the portable index and contains a full-width image', () => {
  const index = readFileSync(resolve(skill,'references/visual-index.md'),'utf8');
  const boards = readdirSync(resolve(skill,'assets')).filter(file => /^\d\d-.*\.png$/.test(file));
  assert.ok(boards.length > 0);
  for (const board of boards) {
    assert.ok(index.includes(`(../assets/${board})`), board);
    const png = readFileSync(resolve(skill,'assets',board));
    assert.equal(png.toString('ascii',1,4), 'PNG');
    assert.ok(png.readUInt32BE(16) >= 960 && png.readUInt32BE(20) >= 300, board);
  }
});

test('the interactive visual guide addresses each board once and sends cues to valid source frames', () => {
  const boards = runInNewContext(source('guide/boards.js') + '\nboards');
  const files = readdirSync(resolve(skill, 'assets')).filter(file => /^\d\d-.*\.png$/.test(file));
  assert.equal(boards.length, files.length);
  assert.deepEqual(new Set(boards.map(row => row[0]+'.png')), new Set(files));
  for (const [id, ...rest] of boards) {
    const frames = rest.at(-1);
    for (const f of frames) assert.ok(Number.isInteger(f) && f > 0 && f <= (id==='11-opening' ? 179 : 3000));
  }
});
