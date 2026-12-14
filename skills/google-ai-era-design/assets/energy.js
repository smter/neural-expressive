/* Portable Canvas 2D studies. Coordinates are CSS pixels unless a frame is supplied.
   Draw calls are stateless so that scrubbing or a suspended tab cannot change a pose. */
const Energy = (() => {
  'use strict';
  const tau = Math.PI * 2;
  const clamp = x => Math.max(0, Math.min(1, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const unit = (f, start, end) => clamp((f - start) / (end - start));
  function sample(f, keys) {
    for (let i = 1; i < keys.length; i++) {
      const [a, x] = keys[i - 1], [b, y] = keys[i];
      if (f <= b) return mix(x, y, unit(f, a, b));
    }
    return keys[keys.length - 1][1];
  }
  function stops(gradient, colors) {
    colors.forEach((color, i) => gradient.addColorStop(i / (colors.length - 1), color));
    return gradient;
  }
  function spark(c, x, y, r) {
    c.moveTo(x, y - r);
    const k = r * 0.247;
    c.quadraticCurveTo(x + k, y - k, x + r, y);
    c.quadraticCurveTo(x + k, y + k, x, y + r);
    c.quadraticCurveTo(x - k, y + k, x - r, y);
    c.quadraticCurveTo(x - k, y - k, x, y - r);
  }

  // Paint by depth, with a single gradient per band. Negative troughs are empty.
  // phase measures drift in radians, hue moves from ember (0) to violet (1).
  function field(c, w, h, phase, hue, pitch = Math.max(16, w / 64)) {
    if (!(w > 0 && h > 0 && pitch > 0)) return;
    const bands = Array.from({length: 16}, () => new Path2D());
    const dy = pitch * 0.533, radiusScale = mix(0.408, 0.357, clamp(hue));
    for (let j = -3; j <= h / dy + 3; j++) {
      const v = j * dy / h;
      for (let i = -2; i <= w / pitch + 2; i++) {
        const u = (i + 0.5 * (j & 1)) * pitch / w;
        const bend = Math.sin(7 * u - 4.4 * v + phase);
        const x = u * w + pitch * (0.75 * bend + 0.5 * Math.sin(9 * v + phase));
        const y = v * h + pitch * 0.8 * Math.sin(8 * u + 2 * v - phase);
        const ridge = Math.cos(19 * u - 6 * v + 2.5 * bend - phase);
        const cross = Math.sin(16 * v + 5 * u + 2 * Math.cos(11 * u + phase));
        const depth = clamp(0.54 + 0.28 * ridge + 0.20 * cross + 0.1 * Math.cos(29 * u + 12 * v - phase));
        if (depth < 0.085) continue;
        spark(bands[Math.round(15 * depth)], x, y, pitch * (0.033 + radiusScale * depth ** 0.82));
      }
    }
    c.save();
    const tint = (a, b) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], clamp(hue)))).join(' ')})`;
    const g = stops(c.createLinearGradient(0, 0, 0, h), [
      tint([85, 24, 30], [96, 50, 95]), tint([94, 32, 43], [106, 58, 123]), tint([86, 38, 65], [78, 58, 127]),
    ]);
    c.fillStyle = g;
    const opacity = c.globalAlpha;
    bands.forEach((path, i) => {
      c.globalAlpha = opacity * (0.12 + 0.82 * i / 15);
      c.fill(path);
    });
    c.restore();
  }

  // Distance 0 is the lower right tangent. Positive distance travels left,
  // turns around the left cap, then returns along the top. One unit is a lap.
  function rimPoint(w, h, distance) {
    const r = h / 2, line = w - h, half = line + Math.PI * r;
    const turn = distance - Math.floor(distance);
    const sign = turn < 0.5 ? 1 : -1;
    const s = (turn < 0.5 ? turn : turn - 0.5) * 2 * half;
    if (s < line) return [sign * (line / 2 - s), sign * r];
    const a = (s - line) / r;
    return [-sign * (line / 2 + r * Math.sin(a)), sign * r * Math.cos(a)];
  }

  // One unbroken stadium per exposure. Project evenly spaced path samples
  // into the color ramp. A uniform angular sweep races along the flat edges.
  function ribbon(c, x, y, w, h, head, span, opacity = 1) {
    if (opacity <= 0 || span <= 0 || w < h || h <= 0) return;
    const angle = s => {
      const [px, py] = rimPoint(w, h, s);
      return Math.atan2(py, px);
    };
    const start = angle(head - span);
    const g = c.createConicGradient(start, x, y);
    const colors = [
      [107, 150, 255, 0], [194, 117, 226, 0.54], [250, 98, 132, 0.88], [255, 132, 62, 1],
      [255, 205, 52, 1], [148, 225, 68, 1], [30, 217, 128, 1], [41, 189, 201, 1],
      [59, 159, 255, 1], [82, 154, 255, 0.92], [88, 154, 255, 0],
    ];
    const count = colors.length - 1;
    for (let i = 0; i <= count * 5; i++) {
      const k = Math.min(count - 1, Math.floor(i / 5));
      const color = colors[k].map((v, j) => mix(v, colors[k + 1][j], i / 5 - k));
      const a = angle(head - span + span * i / (count * 5));
      const offset = i === 0 ? 0 : ((a - start + tau) % tau) / tau;
      g.addColorStop(offset, `rgba(${color.join(',')})`);
    }
    const edge = new Path2D();
    edge.roundRect(x - w / 2, y - h / 2, w, h, h / 2);
    c.save();
    c.strokeStyle = g;
    const base = c.globalAlpha * clamp(opacity);
    const scale = Math.abs(c.getTransform().a);
    for (const [width, alpha, blur] of [[0.32, 0.83, 0.21], [0.091, 0.75, 0.055], [0.019, 0.96, 0]]) {
      c.lineWidth = Math.max(1.5, h * width);
      c.globalAlpha = base * alpha;
      c.filter = blur ? `blur(${h * blur * scale}px)` : 'none';
      c.stroke(edge);
    }
    c.restore();
  }

  function trace(c, x, y, w, h, frame, opacity = 1) {
    if (frame < 54 || opacity <= 0) return;
    const line = w - h, half = line + Math.PI * h / 2;
    const head = sample(frame, [[54, line * 0.065], [81, line], [97, half], [151, half + line * 0.54], [248, half + line], [261, half * 2]]);
    const tail = sample(frame, [[54, 0], [81, line * 0.12], [151, line * 0.36], [201, line], [261, half + line * 0.43]]);
    ribbon(c, x, y, w, h, head / (2 * half), (head - tail) / (2 * half), opacity);
  }

  const stretch = [[1284,220,220], [1286,310,244], [1290,546,312], [1298,670,320], [1307,708,332],
    [1317,962,450], [1325,872,409], [1328,885,416], [1349,944,440]];
  function focusPose(f) {
    const dim = k => sample(f, stretch.map(row => [row[0], row[k]]));
    return {width: dim(1), height: dim(2), spread: sample(f, [[1317,1], [1328,34], [1349,68]])};
  }
  function capsule(c, x, y, f) {
    const {width, height, spread} = focusPose(f);
    const r = height / 2, end = x + width / 2 - r;
    const left = x - width / 2;
    const top = y - r;
    c.save();
    c.beginPath(); c.roundRect(left, top, width, height, r);
    c.fillStyle = '#00b5a2'; c.fill();
    // The light travels up from the left, then rounds the top into the right cap.
    const u = unit(f, 1284, 1333);
    const peak = left + width * u;
    c.save(); c.clip();
    const light = c.createRadialGradient(peak, top, 0, peak, top, r * 1.65);
    c.fillStyle = stops(light, ['#00d2e9','#00cde4a6','#00b5a200']);
    c.fillRect(left, top, width, height); c.restore();
    if (f > 1317) {
      // The radius of a semicircular cap is constant along the straight section.
      // Extend its vertical profile toward the left with a smooth opacity ramp.
      const band = r + spread;
      const colors = ['#00b5a2','#00cae6','#00acc9','#00697c','#00212b','#000d11'];
      function profile(g) {
        g.addColorStop(0, colors[0]);
        for (let i = 1; i <= 5; i++) g.addColorStop((r + spread*(i-3)/2)/band, colors[i]);
        return g;
      }
      c.fillStyle = profile(c.createRadialGradient(end,y,0,end,y,band));
      c.fillRect(end, y-band, band, 2*band);
      for (const side of [-1,1]) {
        c.fillStyle = profile(c.createLinearGradient(0,y,0,y+side*band));
        for (let i=0; i<100; i++) {
          const start = 3*i;
          c.globalAlpha = (1-i/100)**2;
          c.fillRect(end-start-3, y, 3, side*band);
        }
      }
    }
    c.restore();
  }
  function orbit(c, x, y, frame, size = 1) {
    const d = sample(frame, [[390,403], [392,449], [400,563], [406,612], [430,700], [439,714], [454,580]]);
    const rotation = sample(frame, [[390,24],[392,70],[400,191],[407,260],[430,360],[454,421]]) * tau / 360;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    const colors = ['#3186ff','#3186ff','#cf6bfa','#fc3148','#fc423f','#ffb20f','#ffe200','#a8e421','#00b65e','#00b65e','#15b4b1','#3186ff','#3186ff'];
    c.strokeStyle = stops(c.createConicGradient(rotation, 0, 0), colors);
    c.lineWidth = d * 0.211;
    c.beginPath();
    c.arc(0, 0, (d - c.lineWidth) / 2, 0, tau);
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const group = Math.floor(i / 3), order = i % 3;
      const birth = 407 + 2 * group + 3 * order;
      if (frame < birth) continue;
      const u = unit(frame, birth - 3, birth + 6);
      const a = rotation + group * Math.PI / 2 + order * (0.09 + u * 0.17) - 0.28 * unit(frame, 407, 430);
      const distance = d / 2 + 35 + u * (25 + 8 * order);
      c.fillStyle = ['#3186ff','#fc423f','#fec802','#01af57'][group];
      c.beginPath();
      c.arc(distance * Math.cos(a), distance * Math.sin(a), (33 - order * 9) * (0.74 + 0.26*u), 0, tau);
      c.fill();
    }
    c.restore();
  }
  return {clamp, mix, unit, sample, stops, spark, field, rimPoint, ribbon, trace, focusPose, capsule, orbit};
})();
