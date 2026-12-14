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
    const k = r * 0.22;
    c.quadraticCurveTo(x + k, y - k, x + r, y);
    c.quadraticCurveTo(x + k, y + k, x, y + r);
    c.quadraticCurveTo(x - k, y + k, x - r, y);
    c.quadraticCurveTo(x - k, y - k, x, y - r);
  }

  // Paint by depth, with a single gradient per band. Negative troughs are empty.
  // phase measures drift in radians, hue moves from ember (0) to violet (1).
  function field(c, w, h, phase, hue, pitch = Math.max(16, w / 64)) {
    const bands = Array.from({length: 16}, () => new Path2D());
    const dy = pitch * 0.533;
    for (let j = -3; j <= h / dy + 3; j++) {
      const v = j * dy / h;
      for (let i = -2; i <= w / pitch + 2; i++) {
        const u = (i + 0.5 * (j & 1)) * pitch / w;
        const bend = Math.sin(7 * u - 4.4 * v + phase);
        const x = u * w + pitch * (0.75 * bend + 0.5 * Math.sin(9 * v + phase));
        const y = v * h + pitch * 0.8 * Math.sin(8 * u + 2 * v - phase);
        const ridge = Math.cos(19 * u - 6 * v + 2.5 * bend - phase);
        const cross = Math.sin(16 * v + 5 * u + 2 * Math.cos(11 * u + phase));
        const depth = clamp(0.48 + 0.33 * ridge + 0.23 * cross + 0.1 * Math.cos(29 * u + 12 * v - phase));
        if (depth < 0.085) continue;
        spark(bands[Math.round(15 * depth)], x, y, pitch * (0.026 + 0.374 * depth));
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
      c.globalAlpha = opacity * (0.13 + 0.87 * i / 15);
      c.fill(path);
    });
    c.restore();
  }

  // Parametrize by arc length. A conic rotation would race along the straight edges.
  function trace(c, x, y, w, h, frame, opacity = 1) {
    if (frame < 54 || opacity <= 0) return;
    const radius = h / 2, line = w - h, turn = Math.PI * radius, half = line + turn;
    const head = sample(frame, [[54, 0], [81, line], [97, half], [151, half + line * 0.54], [248, half + line], [261, half * 2]]);
    const tail = sample(frame, [[54, 0], [81, line * 0.12], [151, line * 0.36], [201, line], [261, half + line * 0.43]]);
    function point(s) {
      const sign = s < half ? 1 : -1;
      if (sign < 0) s -= half;
      if (s < line) return [x + sign * (line / 2 - s), y + sign * radius];
      const a = (s - line) / radius;
      return [x - sign * (line / 2 + radius * Math.sin(a)), y + sign * radius * Math.cos(a)];
    }
    const colors = ['#fb305600', '#fa3857', '#ffb51b', '#cfe735', '#09cf78', '#1b9edf', '#4285ff', '#b7e6ff'];
    c.save();
    c.lineCap = 'round';
    for (const [width, alpha, blur] of [[0.17, 0.52, 0.13], [0.052, 0.78, 0.035], [0.014, 1, 0]]) {
      c.lineWidth = Math.max(1, h * width);
      c.globalAlpha *= opacity * alpha;
      if (blur) c.filter = `blur(${h * blur * Math.abs(c.getTransform().a)}px)`;
      for (let j = 0; j < 7; j++) {
        const p = point(mix(tail, head, j / 7)), q = point(mix(tail, head, (j + 1) / 7));
        c.strokeStyle = stops(c.createLinearGradient(...p, ...q), colors.slice(j, j + 2));
        c.beginPath();
        c.moveTo(...p);
        for (let k = 1; k <= 20; k++) c.lineTo(...point(mix(tail, head, (j + k / 20) / 7)));
        c.stroke();
      }
      c.filter = 'none';
      c.globalAlpha /= opacity * alpha;
    }
    c.restore();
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
    const t = unit(f, 1284, 1349);
    c.save();
    // Independently shade the right cap. Blur on the entire shape would lose the left contour.
    c.beginPath();
    c.roundRect(x - width / 2, y - r, width, height, r);
    const fill = c.createLinearGradient(x - width / 2, y, x + width / 2, y);
    fill.addColorStop(0, '#00b5a2');
    fill.addColorStop(0.74 * t, '#00b5a2');
    fill.addColorStop(0.08 + 0.86 * t, '#00cde5');
    fill.addColorStop(1, '#00b5a2');
    c.fillStyle = fill;
    c.fill();
    if (f > 1317) {
      const cap = c.createRadialGradient(end, y, 0, end, y, r + spread);
      const edge = k => (r + spread * k) / (r + spread);
      cap.addColorStop(0, '#00b5a2');
      cap.addColorStop(edge(-1), '#00cae6');
      cap.addColorStop(edge(-0.5), '#00acc9');
      cap.addColorStop(edge(0), '#00697c');
      cap.addColorStop(edge(0.5), '#00212b');
      cap.addColorStop(1, '#000d11');
      c.fillStyle = cap;
      c.fillRect(end, y - r - spread, r + spread, height + 2 * spread);
    }
    c.restore();
  }
  function orbit(c, x, y, frame, size = 1) {
    const d = sample(frame, [[390,403], [392,449], [400,563], [406,612], [430,700], [439,714], [454,580]]);
    const rotation = (frame - 390) * 0.049;
    c.save();
    c.translate(x, y);
    c.scale(size, size);
    const colors = ['#3186ff','#a17dff','#fc423f','#ffc905','#01af57','#18c8c7','#3186ff'];
    c.strokeStyle = stops(c.createConicGradient(rotation + 1.06, 0, 0), colors);
    c.lineWidth = d * 0.211;
    c.beginPath();
    c.arc(0, 0, (d - c.lineWidth) / 2, 0, tau);
    c.stroke();
    for (let i = 0; i < 12; i++) {
      const group = Math.floor(i / 3), order = i % 3;
      const birth = 407 + 2 * group + 3 * order;
      if (frame < birth) continue;
      const u = unit(frame, birth - 1, birth + 9);
      const a = rotation + 1.06 + group * Math.PI / 2 + order * (0.09 + u * 0.17);
      const distance = d / 2 + 12 + u * (45 + 8 * order);
      c.fillStyle = ['#3186ff','#fc423f','#fec802','#01af57'][group];
      c.beginPath();
      c.arc(distance * Math.cos(a), distance * Math.sin(a), (33 - order * 10) * Math.sqrt(u), 0, tau);
      c.fill();
    }
    c.restore();
  }
  return {clamp, mix, unit, sample, stops, spark, field, trace, focusPose, capsule, orbit};
})();
