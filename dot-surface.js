/* Limitless v42, F138. Geometry and light in a 1920 × 1080 reference plane.
   The two waves share a center but crest at different radii. All units are px. */
const DotSurface = (() => {
  'use strict';
  const width = 1920, height = 1080;
  const bell = x => Math.exp(-0.5 * x * x);

  // Radial folds at 18° intervals around the lower edge midpoint. Each row is
  // [crest radius, inward shift, spread, tangential shift, lead, shear spread].
  // Blending adjacent profiles avoids seams where the direction changes.
  const folds = [
    [1091, 44, 144, -26, 224,  71], [1096, 67, 138, -32, 171, 116],
    [1087, 56, 134, -30, 113, 148], [1174, 87, 136, -35,  63, 186],
    [1072, 54, 100,  -9, 129, 104], [1151, 56, 103,  -3, 124, 124],
    [1156, 78,  97,  17, 175, 107], [1218, 62, 160,  14, 275,  95],
    [1051, 35,  93,  22, 137,  91], [1036, 67,  89,  17, 171,  82],
    [1051, 52, 138,  11, 224,  76],
  ];
  function profile(angle) {
    const sector = 5 + angle * 10 / Math.PI;
    const values = [0, 0, 0, 0, 0, 0];
    let sum = 0;
    for (let i = Math.max(0, Math.floor(sector) - 2); i <= Math.min(10, Math.ceil(sector) + 2); i++) {
      const weight = bell((sector - i) / 0.59);
      for (let j = 0; j < values.length; j++) values[j] += folds[i][j] * weight;
      sum += weight;
    }
    return values.map(value => value / sum);
  }

  // Push points inward at the crest and shear them along the arc. The returning
  // slope spreads the rows again. Retain a slight sag in the quieter center.
  function displace(x, y) {
    const u = x - width / 2, v = height - y;
    const r = Math.hypot(u, v) || 1;
    const lateral = u / r, up = v / r;
    const [crest, depth, spread, skew, lead, shearWidth] = profile(Math.atan2(u, Math.max(0, v)));
    const squeeze = depth * bell((r - crest) / spread);
    const sweep = skew * bell((r - crest + lead) / shearWidth);
    const sag = bell(u / 400) * Math.max(0, 1 - v / 540);
    return [x - squeeze * lateral - sweep * up + sag * u * 0.024,
            y + squeeze * up - sweep * lateral + 12.5 * sag];
  }

  // Lighting is separate from spacing. The bright right slope sits inside
  // the denser rim. Do not fill the space between the points with a wash.
  function illumination(x, y) {
    const lobe = (cx, cy, sx, sy) => bell((x - cx) / sx) * bell((y - cy) / sy);
    const sky = 32 + 40 * lobe(960, 200, 1850, 500) + 14 * lobe(681, 135, 420, 195);
    const crown = 48 * lobe(415, 214, 85, 110) + 48 * lobe(1160, 18, 96, 46)
      + 36 * lobe(1540, 211, 230, 122) + 26 * lobe(773, 303, 111, 205)
      - 29 * lobe(970, 122, 86, 123) - 18 * lobe(1900, 174, 70, 230);
    const left = 54 * lobe(303, 665, 225, 184) + 38 * lobe(377, 860, 168, 277)
      + 56 * lobe(104, 1040, 140, 247) + 56 * lobe(17, 553, 71, 130)
      + 26 * lobe(157, 237, 136, 125) - 25 * lobe(174, 426, 95, 117);
    const right = 79 * lobe(1610, 518, 119, 146) + 70 * lobe(1550, 903, 206, 331)
      + 26 * lobe(1860, 712, 108, 227) - 25 * lobe(1720, 410, 75, 125)
      - 16 * lobe(1336, 947, 88, 221);
    const shade = 37 * lobe(963, 465, 107, 69) + 22 * lobe(911, 757, 269, 306);
    const rim = 41 * lobe(0, 866, 62, 280) + 33 * lobe(1920, 863, 55, 244);
    return sky + crown + left + right + rim - shade;
  }

  // Every staggered row keeps its identity, including the margin outside the crop.
  function points() {
    const data = [];
    const pitch = 18.5, row = pitch / 2;
    for (let j = -68; j <= 68; j++) {
      for (let i = -58; i <= 58; i++) {
        const [x, y] = displace(width / 2 - 0.25 + i * pitch + ((j + 1) & 1) * row, height / 2 + j * row);
        if (x < -6 || y < -6 || x > width+6 || y > height+6) continue;
        const light = Math.max(16, illumination(x, y));
        const sigma = 0.48 + 0.0031 * light;
        const gain = light * Math.exp(0.075 / (sigma * sigma)) / 255;
        data.push(x, y, sigma, gain);
      }
    }
    return new Float32Array(data);
  }
  return {width, height, points};
})();
