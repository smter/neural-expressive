/* Draw a component in local design units, centred at the current origin.
   f is a fractional source frame at 60 fps. No DOM or wall-clock state. */
const Surfaces = (() => {
  'use strict';
  const {unit, clamp, mix, stops, sample, spark, rimPoint} = Energy;
  const tau = Math.PI * 2;
  function smooth(f, a, b) {
    const t = unit(f, a, b);
    return t * t * (3 - 2 * t);
  }
  function panel(c, x, y, w, h, r, fill) {
    const path = new Path2D();
    path.roundRect(x - w / 2, y - h / 2, w, h, r);
    c.fillStyle = fill;
    c.fill(path);
    return path;
  }
  function label(c, text, x, y, size, color = '#fff', align = 'center', weight = 400) {
    c.font = `${weight} ${size}px "Helvetica Neue", Arial, sans-serif`;
    c.fillStyle = color;
    c.textBaseline = 'middle'; c.textAlign = align;
    c.fillText(text, x, y);
  }
  function pool(c, x, y, rx, ry, color, alpha = 1) {
    if (alpha <= 0 || rx <= 0 || ry <= 0) return;
    c.save(); c.translate(x, y); c.scale(rx, ry);
    c.globalAlpha *= clamp(alpha);
    c.fillStyle = stops(c.createRadialGradient(0, 0, 0, 0, 0, 1), [color, color+'66', color+'00']);
    c.fillRect(-1, -1, 2, 2); c.restore();
  }
  function blur(c, radius) {
    const {a, b} = c.getTransform();
    c.filter = radius ? `blur(${radius * Math.hypot(a, b)}px)` : 'none';
  }

  function generationPose(f) {
    return {
      fill:sample(f, [[769,-0.48], [776,0.54], [783,1.08], [795,1.85]]),
      // Travel clockwise up the left cap, across the top and back under the text.
      turn:sample(f, [[774,0.375], [782,0.48], [791,0.70], [798,0.88], [804,1], [810,1.18], [823,1.39], [835,1.49]]),
      light:smooth(f, 774, 779) * (1 - smooth(f, 824, 834)),
      width:mix(306, 476, smooth(f, 766, 778)),
    };
  }
  function generating(c, f) {
    const {width:w, fill, turn, light} = generationPose(f);
    const h = 140;
    c.save();
    const path = panel(c, 0, 0, w, h, h/2, '#16161b');
    c.save(); c.clip(path);
    const peak = (fill - 0.5) * w;
    c.fillStyle = stops(c.createLinearGradient(peak - 0.93*w, 0, peak + 0.4*w, 0),
      ['#14367800','#213f8b99','#345fee','#4a9ffd','#357bff00']);
    c.fillRect(-w/2, -h/2, w, h);
    pool(c, peak, 0, 246, 170, '#5bf6f7', 0.9 * smooth(f, 779, 783));
    c.restore();
    // Project a soft exposure onto an unbroken contour. Keep the glyphs out of the filter.
    const [x, y] = rimPoint(w, h, turn);
    // Offset the gradient outwards so the opposite straight edge stays dark.
    const nx = x - Math.max((h-w)/2, Math.min((w-h)/2, x));
    const g = stops(c.createRadialGradient(x+nx, 2*y, 70, x+nx, 2*y, 204), ['#98baff','#518dfadc','#5387ff00']);
    c.save(); c.strokeStyle = g;
    const base = c.globalAlpha * light;
    for (const [line, radius, alpha] of [[33,17,0.86],[14,7,0.94],[4,2,0.83]]) {
      blur(c, radius); c.lineWidth = line; c.globalAlpha = base * alpha; c.stroke(path);
    }
    // Soft, closely spaced glints share the same travelling footprint.
    blur(c, 2.2); c.fillStyle = '#c0dbff';
    for (let i = -12; i <= 12; i++) {
      const [px, py] = rimPoint(w, h, turn + i * 0.009);
      c.globalAlpha = base * 0.23 * (1 - Math.abs(i)/13);
      c.beginPath(); spark(c, px, py, 4.5); c.fill();
    }
    c.restore();
    const t = smooth(f, 767, 775);
    label(c, f < 770 ? 'Generate' : 'Generating', -55*t, 2, 44, '#fafbff');
    const shift = smooth(f, 791, 796) + smooth(f, 807, 812) + smooth(f, 823, 828);
    const colors = ['#3169b9','#dc843b','#ea5345','#378ef4','#2a9f7b','#336bdd'];
    for (let i = -3; i < 3; i++) {
      const u = i + shift;
      const scale = t * clamp(Math.min(1+u, 3-u));
      if (scale <= 0) continue;
      c.save(); c.translate(99 + u*32, 1); c.scale(scale, scale);
      panel(c, 0, 0, 36, 36, 18, '#f2f6ff');
      const shade = colors[i+3];
      if (i === 0) label(c, 'M', 0, 2, 21, shade, 'center', 700);
      else if (i === 2) { panel(c, 0, 0, 22, 22, 4, shade); label(c, '31', 0, 1, 13); }
      else { c.beginPath(); spark(c, 0, 0, 14); c.fillStyle = shade; c.fill(); }
      c.restore();
    }
    c.restore();
  }

  return {generating, generationPose};
})();
