/* Limitless v42, F000–179. The light travels around the boundary on its own
   clock relative to the folds. Coordinates are in the 1920 × 1080 film plane. */
const EdgeLight = (() => {
  'use strict';
  const width = 1920, height = 1080, step = 6;
  const bell = t => Math.exp(-0.5 * t * t);
  const unit = t => Math.max(0, Math.min(1, t));
  function smooth(t) {
    const u = unit(t);
    return u * u * (3 - 2*u);
  }

  // The warm and cool fronts outrun the greens. Interpolate their positions
  // before painting so a fast sweep never dissolves between two stills.
  // Each key is [frame, x, horizontal spread, vertical spread, r, g, b].
  const floor = [
    [ // A short green impact and a softer reflection near the landing point.
      [131, 985, 150,  76,  1,  7,  5],
      [132, 973, 205,  78,  9, 74, 28],
      [133, 967, 183,  83, 11, 71, 29],
      [134, 995, 120,  94,  6, 35, 14],
      [136,1030, 132,  97,  6, 30, 12],
      [140,1030, 140,  85,  4, 17,  8],
      [148,1040, 145,  78,  0,  0,  0],
    ], [ // Red runs ahead on the left.
      [131, 816, 130,  75,  0,  0,  0],
      [132, 604, 151,  76, 26, 11,  1],
      [133, 575, 155,  75, 33,  6,  2],
      [134, 452, 111,  90, 74, 22,  9],
      [135, 237, 142, 104, 87, 21, 13],
      [136,  99, 153,  96,101, 34,  7],
      [137,  44, 174,  77, 71, 20,  3],
      [138,  25, 156,  61, 39,  7,  1],
      [141,   0, 167,  51, 17,  3,  1],
      [146,   0, 167,  50,  0,  0,  0],
    ], [ // Yellow-green shoulder, briefly taller than the red front.
      [131, 906,  94,  63,  0,  0,  0],
      [132, 729,  99,  72, 13, 19,  2],
      [133, 716,  99, 113, 31, 80, 13],
      [134, 633, 104, 116, 57, 96, 20],
      [135, 504, 138,  85, 63, 70,  7],
      [136, 507, 170,  79, 38, 42,  4],
      [138, 453, 196,  71, 32, 30,  3],
      [142, 438, 226,  68, 10,  9,  0],
      [146, 403, 224,  66,  0,  0,  0],
    ], [ // Cyan catches up to the right corner a beat after the split.
      [131,1016, 120,  89, 0,  0,  0],
      [132,1183, 103,  83, 1, 10, 10],
      [133,1197, 101, 134, 6, 67, 34],
      [134,1288, 120, 106, 4, 78, 41],
      [135,1397, 149,  69, 4, 54, 29],
      [136,1242, 136,  81, 2, 23, 11],
      [141,1240, 186,  73, 0,  5,  4],
      [145,1240, 190,  73, 0,  0,  0],
    ], [ // The leading blue pools in the corner before lifting off.
      [131,1120,  91,  68,  0,  0,  0],
      [132,1304, 139,  73,  0,  5,  7],
      [133,1342,  78,  80,  2, 23, 32],
      [134,1446,  86,  72,  6, 34, 75],
      [135,1626, 133,  82,  8, 40, 79],
      [136,1755, 111,  78, 16, 56, 77],
      [137,1816, 110,  61, 11, 26, 44],
      [138,1849, 117,  49,  6, 14, 17],
      [141,1920, 127,  51,  0,  0,  0],
    ],
  ];

  // Screen y of the rising edge, its softness, peak blue and vertical center.
  // The top starts catching light while both lower corners are still lit.
  const front = [
    [135, 1110, 100,   0, 1080],
    [136,  919, 128,  49, 1080],
    [137,  737, 151,  88, 1048],
    [138,  493, 198, 119,  906],
    [139,  252, 248, 151,  860],
    [140,   18, 211, 180,  829],
    [141, -184, 185, 180,  829],
  ];
  // Screen y of the trailing edge and the length of its falloff.
  const tail = [
    [140, 1320, 380], [141, 1226, 365], [142, 1136, 354],
    [143, 1010, 372], [144,  885, 401], [145,  724, 424],
    [146,  550, 414], [147,  373, 388], [148,  189, 346], [149, 0, 300],
  ];

  function sample(keys, frame) {
    let i = 1;
    while (i < keys.length - 1 && frame > keys[i][0]) i++;
    const a = keys[i-1], b = keys[i];
    const t = unit((frame - a[0]) / (b[0] - a[0]));
    return a.map((v, j) => v + t * (b[j] - v));
  }

  // Even the narrowest spill spans several samples. Keep the color field
  // small and composite it over the native-resolution marks only once.
  const cols = width / step, rows = height / step;
  function createRenderer(canvas) {
    const target = canvas.getContext('2d');
    const layer = Object.assign(document.createElement('canvas'), {width:cols, height:rows});
    const ctx = layer.getContext('2d');
    const image = ctx.createImageData(cols, rows);
    const data = image.data, horizontal = new Float32Array(cols);
    function pool(x, sx, sy, red, green, blue) {
      if (red + green + blue === 0) return;
      const left = Math.max(0, Math.floor((x - 3.5*sx) / step));
      const right = Math.min(cols, Math.ceil((x + 3.5*sx) / step));
      for (let col = left; col < right; col++) horizontal[col] = bell(((col+0.5)*step - x) / sx);
      for (let row = rows-1; row >= 0; row--) {
        const h = height - (row+0.5)*step;
        if (h > 3.5*sy) break;
        const vertical = bell(h / sy);
        for (let col = left; col < right; col++) {
          const gain = horizontal[col] * vertical;
          const p = (row*cols + col)*4;
          data[p] += red * gain;
          data[p+1] += green * gain;
          data[p+2] += blue * gain;
        }
      }
    }
    function blue(p, light) {
      data[p] += light * 0.33;
      data[p+1] += light * 0.71;
      data[p+2] += light;
    }
    function rise(frame) {
      if (frame <= 135 || frame >= 149) return;
      const [, lead, soft, peak, center] = sample(front, frame);
      const [, end, fade] = sample(tail, frame);
      const turn = bell((frame-138) / 1.15);
      const extent = 398 + 55 * unit(140-frame);
      for (let row = 0; row < rows; row++) {
        const y = (row+0.5)*step, h = height - y;
        const head = smooth(0.5 + (y-lead) / (2*soft));
        const wake = 1 - (1 - unit((end-y) / fade)) ** 2;
        const gain = (peak * bell((y-center) / extent) + 21 * turn * bell(h/107)) * head * wake;
        if (gain < 0.5) continue;
        // At the bend the same blue spreads across the floor as well.
        const spread = 42 + 60 * bell(h / 43) * (1 - smooth((frame-139) / 3));
        for (let col = 0; col < 3.5*spread/step; col++) {
          const light = gain * bell(((col+0.5)*step + 4) / spread);
          blue((row*cols + col)*4, light);
          blue((row*cols + cols-1-col)*4, light);
        }
      }
    }
    return frame => {
      data.fill(0);
      for (let i = 3; i < data.length; i += 4) data[i] = 255;
      // A dim blue-violet floor is present before impact and after the crest.
      const rest = smooth((frame - 142) / 15);
      const focus = smooth((frame - 133) / 10);
      const left = unit(frame/115), right = unit(frame/78), base = unit(frame/60);
      const lift = 10*bell((frame-59)/13) * base * unit((110-frame)/20);
      pool(53, 385 - 160*focus, 113 + rest*63, 18*left, 27*left, 50*left);
      pool(1920, 264 - 35*focus, 122 + rest*116, 26*right, 17*right, 55*right);
      pool(1040, 520 + rest*100, 82 + rest*84, 5*base + rest*16 + lift/2,
        5*base + rest*16 + lift/2, 12*base + rest*37 + lift);
      const dusk = bell((frame-147) / 4);
      pool(1100, 680, 84, 8*dusk, 8*dusk, 17*dusk);
      const reflection = smooth((frame-133) / 3) * (1 - smooth((frame-138) / 8));
      pool(978, 441, 175, 8*reflection, 11*reflection, 19*reflection);
      if (frame > 130) {
        const gain = unit(frame-130);
        for (const keys of floor) {
          const [,x,sx,sy,r,g,b] = sample(keys, frame);
          pool(x, sx, sy, r*gain, g*gain, b*gain);
        }
      }
      rise(frame);
      ctx.putImageData(image, 0, 0);
      target.save();
      target.globalCompositeOperation = 'lighter';
      target.drawImage(layer, 0, 0, width, height);
      target.restore();
    };
  }
  return {createRenderer};
})();
