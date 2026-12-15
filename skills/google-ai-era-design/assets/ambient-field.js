/* Load energy.js first. The host supplies visible time in seconds, independent
   of any player, progress indicator or typing animation. Coordinates are CSS px. */
const AmbientField = (() => {
  const {sin, cos, exp, min, max, PI} = Math;
  const colors = ['#677ffd','#80bcfe','#8a8fff','#a37efd','#bd88fc',
                  '#898cff','#61c7fa','#7188ff','#b98aff','#f0a1dd'];
  const period = 36;

  // Keep a trough behind left-aligned copy. The main silhouette stays anchored
  // while a shallower bend and a traveling highlight pass through each row.
  function lattice(w, h, compact) {
    const pitch = compact ? 8 : max(7.6, min(14, w / 162));
    const lift = min(.035*h, 4*pitch);
    const columns = Math.ceil(w / pitch) + 12;
    const points = new Float32Array(columns * 93 * 8);
    let n = 0;
    for (let i = -6; i < columns - 6; i++) {
      for (let row = -46; row <= 46; row++) {
        const u = (i + (row & 1) * .5) * pitch / w, v = row / 46;
        const fold = sin(11*u + 2*v - .21) + .4*sin(17*u - 4*v + .71);
        // In portrait the device hides the center. Let the two ends crest
        // just outside its shoulders, leaving a clear zone behind the title.
        const side = Energy.clamp((Math.abs(u - .5) - .2)*4.4);
        const spine = compact ? .16 + .16*cos(PI*(u - .5))**2 + .018*sin(15*u)
          : .756 + .115*sin(9.8*u - 1.05) - .267*Energy.clamp((u - .34)*2.18) + .035*sin(15*u - 1.2);
        const x = u*w + pitch*(2.65*fold + 1.84*cos(14*u + 3.25*v));
        const y = h*spine + pitch*(25*v + 2*sin(17*u + 3.1*v) + 2*cos(8*v + 11*u));
        const shade = compact ? .27 + .68*side : 1 - .75*exp(-(((u-.25)/.184)**2))
          * (1 - Energy.clamp((y/h + .068*cos(12.5*u + 2*v + .7) - .73)*6));
        const falloff = (1 - v*v)**1.3 * shade;
        if (falloff < .095) continue;
        points[n++] = x - 1.08*pitch*sin(9*u - 3.2*v);
        points[n++] = y + (.068*h - lift)*cos(12.5*u + 2*v + .7)
          - 1.25*pitch*sin(16*u + 4.8*v + fold);
        points[n++] = falloff;
        points[n++] = 12.5*u + 2*v + .7;
        points[n++] = 16*u + 4.8*v + fold;
        points[n++] = 32*u + 2.3*fold - 3.8*v;
        points[n++] = 12*u - 10*v;
        points[n++] = 9*u - 3.2*v;
      }
    }
    return {w, h, pitch, compact, lift, points: points.subarray(0, n)};
  }

  function create() {
    let grid;
    return function paint(c, w, h, seconds, compact = w < 801 && h > w) {
      if (!c || w <= 0 || h <= 0 || typeof Path2D === 'undefined') return;
      if (!grid || w !== grid.w || h !== grid.h || compact !== grid.compact) grid = lattice(w, h, compact);
      const {pitch, lift, points: p} = grid;
      const t = (seconds % period) * 2*PI / period;
      const bands = Array.from({length: 24}, () => new Path2D());
      // Integral harmonics meet with the same velocity at the loop boundary.
      // The crest leads the bend. Vary size and light together, leaving dark gaps.
      for (let n = 0; n < p.length; n += 8) {
        const ridge = .6 + .31*cos(p[n+4] - 3*t) + .24*sin(p[n+5] - 5*t)
          + .135*cos(p[n+6] - 2*t);
        const depth = Energy.clamp(ridge) * p[n+2];
        if (depth < .095) continue;
        const x = p[n] + 1.08*pitch*sin(p[n+7] - 2*t);
        const y = p[n+1] + lift*cos(p[n+3] - 2*t) + 1.25*pitch*sin(p[n+4] - 3*t);
        if (x < -pitch || x > w + pitch || y < -pitch || y > h + pitch) continue;
        Energy.spark(bands[Math.round(depth*23)], x, y, pitch*(.045 + .342*depth));
      }
      c.save();
      c.fillStyle = Energy.stops(c.createLinearGradient(0, 0, w, 0), colors);
      const opacity = c.globalAlpha;
      bands.forEach((band, i) => {
        c.globalAlpha = opacity*(.013 + .49*(i/23)**1.8);
        c.fill(band);
      });
      c.restore();
    };
  }
  return {create, period};
})();
