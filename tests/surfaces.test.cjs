const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {runInNewContext} = require('node:vm');
const {resolve} = require('node:path');
const asset = file => readFileSync(resolve(__dirname, '../skills/google-ai-era-design/assets', file), 'utf8');
const S = runInNewContext(asset('energy.js') + '\n' + asset('material-glyphs.js') + '\n' + asset('surfaces.js') + '\nSurfaces');

test('the blue fill crosses before the light reaches the right cap and returns along the bottom', () => {
  const pose = S.generationPose;
  assert.ok(pose(776).fill < 0.6 && pose(783).fill > 1);
  assert.equal(pose(783).light, 1);
  assert.equal(pose(804).turn, 1);
  assert.ok(pose(823).turn - pose(774).turn >= 1);
  for (let f = 770; f < 835; f++) assert.ok(pose(f + 1).turn >= pose(f).turn);
  assert.equal(pose(835).light, 0);
});

test('the phone pulls back while the keyboard settles and the wave keeps moving', () => {
  const pose = S.phonePose;
  assert.ok(pose(891).rise > 250 && pose(901).rise < 80);
  for (let f = 891; f < 929; f++) {
    assert.ok(pose(f + 1).zoom <= pose(f).zoom);
    assert.ok(pose(f + 1).rise <= pose(f).rise);
    assert.ok(pose(f + 1).phase > pose(f).phase);
  }
  assert.equal(pose(915).rise, 0);
  assert.equal(pose(929).hue, 1);
});

test('Create lights the floor before the upper left', () => {
  assert.ok(S.createPose(1125).bottom > 0);
  assert.equal(S.createPose(1125).top, 0);
  assert.ok(S.createPose(1146).hotspot < 0);
  assert.equal(S.createPose(1146).top, 1);
});

test('clock light stays at the bottom, peaking before the end of the push in', () => {
  for (let f = 1154; f <= 1186; f++) assert.ok(Math.abs(S.clockPose(f).x) <= 9);
  assert.ok(S.clockPose(1169).energy > S.clockPose(1186).energy);
  assert.ok(S.clockPose(1169).zoom < S.clockPose(1186).zoom);
});

test('the list spreads from lower right and reveals each item in order', () => {
  const pose = S.packingPose;
  assert.ok(pose(1187).x > pose(1194).x && pose(1213).x > pose(1209).x);
  for (let f = 1187; f <= 1215; f++) {
    const {rows} = pose(f);
    assert.ok(rows.every((a,i) => !i || a <= rows[i-1]));
  }
  assert.ok(pose(1213).rows.every(a => a === 1));
});

test('voice marks grow without crossing or overlapping their neighbours', () => {
  for (let f = 1350; f <= 1414; f++) {
    const marks = S.pulsePose(f);
    assert.ok(marks.some(m => m.width > m.height * 1.7));
    for (let i=1; i<marks.length; i++) {
      const a = marks[i-1], b = marks[i];
      assert.ok(b.y - a.y > (a.height+b.height)/2);
    }
  }
});

test('the dock opens first, its floor brightens, then light gathers inside the input', () => {
  const pose = S.dockPose;
  assert.ok(pose(1415).width < pose(1424).width * 0.5);
  assert.equal(pose(1415).top, 1);
  assert.equal(pose(1443).floor, 1);
  assert.equal(pose(1443).inward, 0);
  assert.ok(pose(1470).inward > pose(1470).floor);
});

test('the microphone expands with the composer and holds steady under the rising light', () => {
  assert.ok(S.micPose(1415).radius < S.micPose(1426).radius);
  assert.equal(S.micPose(1430).radius, S.micPose(1470).radius);
  assert.ok(S.micPose(1470).x < S.dockPose(1470).width/3);
});

test('a task highlight recedes to the centre while the indicator advances right', () => {
  for (let f=1471; f<1503; f++) {
    const a = S.taskPose(f), b = S.taskPose(f+1);
    assert.ok(a.hotspot >= b.hotspot && b.left >= a.left);
    assert.ok(b.left < b.right && b.right <= 377);
  }
});

test('the watch and the flight suggestion settle on different paths', () => {
  for (let f=1504; f<1536; f++) {
    const a = S.watchPose(f), b = S.watchPose(f+1);
    assert.ok(b.zoom < a.zoom && b.offset < a.offset);
    assert.ok(b.light <= a.light);
  }
  assert.ok(Math.abs(S.watchPose(1536).offset) < 2);
});

test('the itinerary rolls into a rounded square, recoils and resolves into four lobes', () => {
  const pose = S.planPose;
  assert.ok(pose(1537).petals > 7 && pose(1537).four === 0);
  assert.ok(pose(1551).four > 16 && pose(1551).petals === 0);
  assert.ok(pose(1560).angle < pose(1551).angle && pose(1595).angle > pose(1560).angle);
  assert.ok(pose(1601).oval > 9 && pose(1667).four > 13);
  assert.equal(pose(1601).percent, 31);
  assert.equal(pose(1602).percent, 43);
  for (let f=1537; f<1667; f++) assert.ok(pose(f+1).percent >= pose(f).percent);
});

const demos = runInNewContext(readFileSync(resolve(__dirname,'../light-demos.js'),'utf8') + '\nLightDemos', {Surfaces:S});

test('the waiting rim continues from the filmed position without refilling the button', () => {
  const end = S.generationPose(824);
  for (let f=824; f<1300; f++) {
    const a = S.generationPose(f,true), b = S.generationPose(f+120,true);
    assert.ok(Math.abs(b.turn-a.turn-1)<1e-10);
    assert.ok(Math.abs(b.light-a.light)<1e-10 && a.light > 0.7);
    assert.equal(a.fill,end.fill);
  }
  assert.equal(S.generationPose(824,true).turn,end.turn);
});

test('ambient light stays out of the label and does not replay an entrance', () => {
  for (let t=64; t<1400; t++) {
    const pose = key => demos.sample(key,t,false,false).frame;
    assert.equal(S.phonePose(pose('phone')).rise,0);
    assert.equal(S.dockPose(pose('dock')).width,804);
    assert.ok(S.packingPose(pose('packing')).rows.every(a=>a===1));
    assert.equal(S.clockPose(pose('clock')).zoom,1.14);
    assert.equal(S.createPose(pose('create')).width,456);
  }
});

test('sustained demonstrations ease through the seam, hold on alternate ticks and respect reduced motion', () => {
  for (const key of ['generating','phone','create','clock','packing','focus','pulse','dock','task']) {
    const values = Array.from({length:60},(_,i)=>demos.sample(key,200+i,false,false).frame);
    assert.equal(new Set(values).size<=31,true);
    assert.ok(new Set(values).size>1);
    assert.equal(demos.sample(key,10,true,false).frame,demos.sample(key,500,true,false).frame);
    assert.equal(demos.sample(key,500,true,true).running,false);
  }
  for (const key of ['focus','pulse']) {
    const last = key === 'focus' ? 65 : 64;
    const frame = t => demos.sample(key,last+t,false,false).frame;
    assert.equal(frame(0),frame(320));
    assert.ok(Math.abs(frame(318)-frame(320))<0.05);
  }
});

test('the watch settles and the itinerary reaches a stable result without winding backwards', () => {
  assert.equal(demos.sample('watch',33).running,false);
  let previous = 0;
  for (let t=0; t<400; t++) {
    const {frame,running} = demos.sample('plan',t);
    const {percent,finish} = S.planPose(frame);
    assert.ok(percent>=previous && percent<=100);
    previous = percent;
    if (t>=259) {
      assert.equal(percent,100);
      assert.equal(finish,1);
      assert.equal(running,false);
    }
  }
});

test('the web presentation slows the badge trio without freezing the blue edge then resumes at the same rim position', () => {
  const frame = time => demos.sample('generating',time,false,false).frame;
  assert.deepEqual([16,31,61,91,106,144,145,147].map(frame),[779,780,782,784,785,823,824,826]);
  assert.equal(demos.sample('generating',0,true,false).frame,782);
});
