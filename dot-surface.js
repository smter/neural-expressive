/* Limitless v42, F131–165. Geometry and light in a 1920 × 1080 reference plane.
   The impact feeds two rising folds. All distances are in pixels. */
const DotSurface = (() => {
  'use strict';
  const width = 1920, height = 1080;
  const bell = x => Math.exp(-0.5 * x * x);

  // F138 reference folds at 18° intervals around the impact. Each row is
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

  // Lighting is separate from spacing. The bright right slope sits inside
  // the denser rim. Do not fill the space between the points with a wash.
  function illumination(x, y) {
    const lobe = (cx, cy, sx, sy) => bell((x - cx) / sx) * bell((y - cy) / sy);
    const sky = 32 + 40 * lobe(960, 200, 1850, 500) + 14 * lobe(681, 135, 420, 195);
    const crown = 48 * lobe(415, 214, 85, 110) + 48 * lobe(1160, 18, 96, 46)
      + 36 * lobe(1540, 211, 230, 122) + 26 * lobe(773, 303, 111, 205)
      - 29 * lobe(970, 122, 86, 123) - 18 * lobe(1900, 174, 70, 230);
    const left = 54 * lobe(303, 665, 225, 184) + 38 * lobe(377, 860, 168, 277)
      + 67 * lobe(104, 1050, 142, 219) + 56 * lobe(17, 553, 71, 130)
      + 26 * lobe(157, 237, 136, 125) - 25 * lobe(174, 426, 95, 117);
    const right = 79 * lobe(1610, 518, 119, 146) + 70 * lobe(1550, 903, 206, 331)
      + 26 * lobe(1860, 712, 108, 227) - 25 * lobe(1720, 410, 75, 125)
      - 16 * lobe(1336, 947, 88, 221);
    const shade = 37 * lobe(963, 465, 107, 69) + 22 * lobe(911, 757, 269, 306);
    const rim = 46 * lobe(0, 807, 53, 294) + 46 * lobe(1920, 817, 43, 257);
    return sky + crown + left + right + rim - shade;
  }

  const first = 131, anchor = 138, last = 165, fps = 30;
  const mix = (a, b, t) => a + (b - a) * t;

  // Each row gives frame, travel relative to F138 (px), fold strength, then
  // dot contrast every 160 px from the impact. The density ridge slows down
  // before the light reaches the upper corners. The wake fades inside out.
  const wave = [
    [131, -680, 0.48,  57,  92, 127,  85,   5,   0,   0,   0,   0,   0,   0],
    [132, -543, 0.60,   0,  39, 110, 153, 107,  24,   0,   0,   0,   0,   0],
    [133, -426, 0.67,   0,   8,  70, 147, 130,  92,  19,   0,   0,   0,   0],
    [134, -322, 0.73,   4,  13,  37, 118, 131,  97,  62,  18,   2,   0,   0],
    [135, -228, 0.80,   8,  19,  37,  90, 128, 104,  85,  53,  19,   5,   0],
    [136, -145, 0.87,  15,  23,  42,  79, 111, 106,  92,  74,  47,  18,   5],
    [137,  -70, 0.94,  19,  25,  39,  73, 101, 109,  92,  84,  64,  33,  12],
    [138,    0, 1.00,  24,  28,  40,  69,  91, 107,  98,  97,  82,  60,  28],
    [139,   64, 1.04,  23,  26,  37,  63,  84,  99, 102,  94,  84,  65,  45],
    [141,  177, 1.09,  20,  25,  35,  52,  66,  87, 101, 102,  98,  98,  84],
    [143,  278, 1.11,  13,  18,  28,  41,  52,  68,  86, 102, 101, 100,  89],
    [145,  369, 1.12,   6,   9,  17,  27,  37,  47,  70,  94, 104, 101,  91],
    [147,  452, 1.10,   1,   3,   8,  16,  24,  32,  46,  73,  94, 100,  98],
    [150,  563, 1.00,   0,   0,   2,   5,  11,  18,  32,  53,  69,  71,  74],
    [153,  665, 0.85,   0,   0,   0,   1,   2,   6,  17,  35,  52,  57,  60],
    [156,  760, 0.65,   0,   0,   0,   0,   1,   2,   8,  25,  37,  40,  45],
    [159,  850, 0.40,   0,   0,   0,   0,   0,   1,   3,  13,  22,  25,  29],
    [162,  935, 0.20,   0,   0,   0,   0,   0,   0,   1,   7,  14,  16,  17],
    [165, 1015, 0.00,   0,   0,   0,   0,   0,   0,   0,   0,   0,   0,   0],
  ];
  function interpolate(keys, frame) {
    const i = keys.findIndex(row => row[0] >= frame);
    const a = keys[Math.max(0, i - 1)], b = keys[i];
    if (frame === b[0]) return b;
    return a.map((v, j) => mix(v, b[j], (frame - a[0]) / (b[0] - a[0])));
  }
  function contrast(row, radius) {
    const index = Math.min(radius / 160, 10);
    const i = Math.min(Math.floor(index), 9);
    return mix(row[i + 3], row[i + 4], index - i);
  }

  // Track the two side creases independently. Each key gives the distance
  // from center at the foot of each crease, then its highlight height above
  // the lower edge. The left foot sweeps outward faster than the right.
  const sides = [
    // frame   left  right   rise L  rise R
    [131,      295,   272,     245,    140],
    [132,      372,   351,     290,    232],
    [133,      447,   439,     335,    320],
    [134,      532,   521,     355,    396],
    [135,      619,   588,     380,    459],
    [136,      707,   644,     409,    500],
    [137,      780,   700,     443,    528],
    [138,      849,   752,     485,    546],
    [139,      887,   787,     532,    559],
    [141,      943,   819,     650,    583],
    [143,      968,   846,     796,    653],
    [146,      994,   892,     930,    817],
    [150,     1040,   960,    1140,   1080],
    [165,     1200,  1190,    1500,   1500],
  ];
  function sideAt(frame, left) {
    const key = interpolate(sides, frame);
    const reach = key[left ? 1 : 2], rise = key[left ? 3 : 4];
    // Near the foot the normal is almost horizontal. The top turns in
    // more sharply on the left, leaving the right flank nearly upright.
    const bend = (left ? 0.123 : 0.045) / reach;
    const launch = Math.min(1, Math.max(0, (anchor - frame) / 2.6));
    const climb = Math.min(1, Math.max(0, (frame - anchor) / 2.8));
    const early = bell((frame - 133) / 1.54);
    const fade = 1 - 0.59 * bell((frame - first) / 1.59);
    const flash = 0.18 * bell((frame - 135.55) / 1.34);
    return {reach, rise, bend, launch, climb, early, fade, flash, left, sign: left ? -1 : 1};
  }

  // Blend a shallow parabola into the upper arc. Its horizontal offset
  // sets the compression and its slope sets the direction of displacement.
  // Both corrections vanish at the approved F138 pose.
  function displace(p, row, side) {
    const travel = row[1], strength = row[2];
    const h = p.altitude, u = Math.abs(p.x - width / 2);
    const weight = side.launch * p.flank;
    const along = u + side.bend * h * h - side.reach - (side.left ? 139 : 136);
    const distance = mix(p.radius - p.crest - travel, along, weight);
    const squeeze = p.depth * strength * bell(distance / p.spread);
    const sweep = p.skew * strength * bell((distance + p.lead * strength) / p.shearWidth);
    const across = mix(p.lateral, side.sign, weight);
    const up = mix(p.up, 2 * side.bend * h, weight);
    // The reflected fold lingers at the side while its crest runs upwards.
    const rim = (side.left ? 41 : 27) * side.climb * strength
      * bell((u - 1073) / 110) * bell((h - side.rise) / 305);
    return [p.x - squeeze * across - sweep * up + p.sagX - side.sign * rim,
            p.y + squeeze * up - sweep * across + p.sagY];
  }
  const halfColumns = 58, rowLength = 2 * halfColumns + 1;
  function lattice() {
    const grid = [], reference = interpolate(wave, anchor);
    const left = sideAt(anchor, true), right = sideAt(anchor, false);
    const pitch = 18.5, half = pitch / 2;
    for (let j = -68; j <= 68; j++) {
      for (let i = -halfColumns; i <= halfColumns; i++) {
        const x = width / 2 - 0.25 + i * pitch + ((j + 1) & 1) * half;
        const y = height / 2 + j * half;
        const u = x - width / 2, v = height - y, radius = Math.hypot(u, v) || 1;
        const [crest, depth, spread, skew, lead, shearWidth] = profile(Math.atan2(u, Math.max(0, v)));
        const sag = bell(u / 400) * Math.max(0, 1 - v / 540);
        const p = {x, y, radius, lateral: u / radius, up: v / radius,
          crest, depth, spread, skew, lead, shearWidth, sagX: sag * u * 0.024, sagY: 12.5 * sag};
        p.altitude = Math.max(0, v);
        const t = Math.max(0, Math.min(1, (Math.abs(p.lateral) - 0.35) / 0.48));
        p.flank = t * t * (3 - 2 * t) * bell((p.altitude / 493) ** 2);
        const [px, py] = displace(p, reference, u < 0 ? left : right);
        p.light = Math.max(16, illumination(px, py));
        p.relief = p.light / contrast(reference, Math.hypot(px - width / 2, height - py));
        grid.push(p);
      }
    }
    return grid;
  }

  // Keep the bright slope just inside the compressed rows. As the crest
  // leaves the frame, the remaining points catch light up each side.
  function movingLight(p, row, side, x, y, focus) {
    const u = Math.abs(x - width / 2), h = height - y;
    const radius = Math.hypot(u, h);
    const base = contrast(row, radius);
    const lift = h - side.rise;
    if (row[0] < anchor) {
      const flank = u + side.bend * h * h - side.reach;
      const highlight = bell(lift / (side.left ? 123 : 160));
      const foot = bell(h / 84);
      const shoulder = bell((h - 581) / 138);
      const {early, fade, flash} = side;
      const offset = side.left ? 34 - 88 * foot + early * (132 * foot - 94 * shoulder)
        : (32 + early * 11) * (1 - shoulder) - 86 * early * shoulder;
      const ridge = bell((flank + offset) / (side.left ? 95 : 86));
      const crown = 0.23 * bell(u / 231) * bell((h - 680) / 123);
      const gap = bell((h - 203) / 86);
      const peak = (0.22 + 0.36 * highlight + 0.24 * foot - (side.left ? 0.21 : 0.1) * gap) * ridge;
      const skirt = 0.26 * bell((flank - 139) / 156) * bell(h / 204);
      const wash = 0.84 + 0.06 * p.lateral ** 2 - crown
        + flash * bell(h / 274);
      // The near edge on the left flares first. The right shoulder holds
      // the highlight higher up, keeping the two creases out of lockstep.
      const split = side.left ? 0.23 * foot * bell((flank - 170) / 115) - 0.17 * shoulder * ridge
        : 0.22 * shoulder * ridge - 0.12 * foot * ridge;
      return base * mix(wash + fade * (peak + skirt + split), p.relief, focus);
    }
    const rim = bell((u - 976) / 68) * bell(lift / 280);
    const shoulder = bell((u - (side.left ? 588 : 655)) / 107) * bell((lift - 262) / 143);
    const high = bell((u - 712) / 86) * bell((h - 554) / 142);
    const shade = 0.80 + 0.27 * p.lateral ** 2 + (side.left ? 0.56 : 0.23) * shoulder
      + (side.left ? 0.03 : 0.25) * high;
    return base * mix(shade, p.relief, focus) + (side.left ? 39 : 17) * rim * side.climb * row[2];
  }

  // Cache integer poses lazily. Only the 35 source samples are retained.
  const poses = new Map();
  let grid;
  function pose(frame) {
    if (poses.has(frame)) return poses.get(frame);
    grid ??= lattice();
    const data = new Float32Array(grid.length * 4);
    const row = interpolate(wave, frame), focus = bell((frame - anchor) / 1.55);
    const left = sideAt(frame, true), right = sideAt(frame, false);
    let i = 0;
    for (const p of grid) {
      const side = p.x < width / 2 ? left : right;
      const [x, y] = displace(p, row, side);
      const light = frame === anchor ? p.light : movingLight(p, row, side, x, y, focus);
      const sigma = 0.48 + 0.0031 * light;
      data[i++] = x;
      data[i++] = y;
      data[i++] = sigma;
      // Compensate for peaks falling between pixel centers.
      data[i++] = light * Math.exp(0.075 / (sigma * sigma)) / 255;
    }
    poses.set(frame, data);
    return data;
  }

  // Interpolate positions and weights, never rendered images. Reuse the
  // destination during playback so slow motion does not allocate per tick.
  function sample(frame, lit, target) {
    const f = Math.max(first, Math.min(last, frame));
    const a = pose(Math.floor(f)), b = pose(Math.ceil(f)), t = f % 1;
    target ??= new Float32Array(a.length);
    for (let i = 0; i < a.length; i += 4) {
      target[i] = mix(a[i], b[i], t);
      target[i+1] = mix(a[i+1], b[i+1], t);
      target[i+2] = lit ? mix(a[i+2], b[i+2], t) : 0.82;
      target[i+3] = lit ? mix(a[i+3], b[i+3], t) : 0.58;
    }
    return target;
  }
  function points(frame = anchor, {lit = true, crop = true, stretch = 1} = {}) {
    const data = fitColumns(sample(frame, lit), stretch);
    if (!crop) return data;
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      const x = data[i], y = data[i+1];
      if (x < -6 || y < -6 || x > width / Math.max(1, stretch)+6 || y > height+6) continue;
      data.copyWithin(count, i, i+4);
      count += 4;
    }
    return data.subarray(0, count);
  }

  // Sizzle v32, F938–985. Use the spark from energy.js with its quadratic
  // control point rounded to (1/4, 1/4). Each quadrant has area r²/3.
  // Match the old Gaussian's integral (2πσ²) without changing its light track.
  const radiusPerSigma = Math.sqrt(1.5 * Math.PI);

  // Integrate the curved edge over each pixel. At this scale a hard test at
  // the pixel center makes moving tips blink as they cross the pixel grid.
  // On [0,1] the edge is y = x + 2 - sqrt(1 + 8x). Outside the curve, the
  // two missing caps of a quadrant are disjoint. Subtract them from 1/3.
  function integral(x) {
    const u = 1 + 8*x;
    return x * (0.5*x + 2) - (u * Math.sqrt(u) - 1) / 12;
  }
  function corner(x, y) {
    const u = Math.min(1, Math.abs(x)), v = Math.min(1, Math.abs(y));
    const area = u + v <= 0.75 + 0.25 * (u-v)**2
      ? u * v : integral(u) + integral(v) - 1/3;
    return x * y < 0 ? -area : area;
  }

  function createGL(canvas) {
    const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, preserveDrawingBuffer:false});
    if (!gl) return null;
    const program = gl.createProgram();
    function attach(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    attach(gl.VERTEX_SHADER, `#version 300 es
      layout(location = 0) in vec4 spot;
      uniform vec2 size;
      flat out vec4 dotData;
      void main() {
        vec2 center = vec2(spot.x, size.y - spot.y);
        gl_Position = vec4(center / size * 2.0 - 1.0, 0.0, 1.0);
        gl_PointSize = 9.0;
        dotData = vec4(center, spot.zw);
      }`);
    attach(gl.FRAGMENT_SHADER, `#version 300 es
      precision highp float;
      flat in vec4 dotData;
      uniform float diamond;
      out vec4 color;
      // Signed area from the origin to each of the four pixel corners.
      float coverage(vec2 delta, float radius) {
        vec4 p = vec4(delta - 0.5, delta + 0.5) / radius;
        vec4 a = min(abs(p), 1.0);
        vec4 u = 1.0 + 8.0*a;
        vec4 area = a * (0.5*a + 2.0) - (u * sqrt(u) - 1.0) / 12.0;
        vec4 x = a.xzxz, y = a.yyww;
        vec4 corners = mix(area.xzxz + area.yyww - 1.0/3.0, x*y,
          lessThanEqual(x+y, 0.75 + 0.25*(x-y)*(x-y)));
        corners *= sign(p.xzxz * p.yyww);
        return clamp(dot(corners, vec4(1,-1,-1,1)) * radius * radius, 0.0, 1.0);
      }
      void main() {
        vec2 delta = gl_FragCoord.xy - dotData.xy;
        vec2 offset = delta / dotData.z;
        float light = dotData.w * (diamond > 0.5
          ? coverage(delta, ${radiusPerSigma} * dotData.z)
          : exp(-0.5 * dot(offset, offset)));
        color = vec4(light * vec3(0.89, 0.98, 1.0), 1.0);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
    gl.clearColor(5/255, 6/255, 8/255, 1);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    const shape = gl.getUniformLocation(program, 'diamond');
    return (data, diamond) => {
      gl.uniform1f(shape, Number(diamond));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.POINTS, 0, data.length / 4);
      return !gl.isContextLost();
    };
  }

  function createPixels(ctx) {
    const image = ctx.createImageData(width, height);
    const pixels = new Uint32Array(image.data.buffer);
    image.data.set([5, 6, 8, 255]);
    const background = pixels[0];
    // Subpixel Gaussian lookup for machines without WebGL2.
    const weights = Float32Array.from({length: 4096}, (_, i) => 255 * Math.exp(-i / 512));
    // Reuse the preceding row of corner areas for each 9 px sprite.
    const above = new Float64Array(10);
    function paint(p, light) {
      image.data[p] += light * 0.89;
      image.data[p+1] += light * 0.98;
      image.data[p+2] += light;
    }
    function drawDiamond(x, y, r, gain) {
      const left = Math.max(0, Math.floor(x-r)), right = Math.min(width, Math.ceil(x+r));
      const top = Math.max(0, Math.floor(y-r)), bottom = Math.min(height, Math.ceil(y+r));
      const scale = 255 * gain * r * r;
      for (let row = top; row <= bottom; row++) {
        const v = (row-y) / r;
        let previous = 0;
        for (let col = left; col <= right; col++) {
          const area = corner((col-x) / r, v);
          const strip = area - above[col-left];
          above[col-left] = area;
          if (row > top && col > left) paint(((row-1) * width + col-1) * 4, (strip-previous) * scale);
          previous = strip;
        }
      }
    }
    return (data, diamond) => {
      pixels.fill(background);
      for (let i = 0; i < data.length; i += 4) {
        const x = data[i], y = data[i+1], sigma = data[i+2], gain = data[i+3];
        if (gain < 0.5 / 255 || x < -4 || x > width + 4 || y < -4 || y > height + 4) continue;
        if (diamond) {
          drawDiamond(x, y, radiusPerSigma * sigma, gain);
          continue;
        }
        const scale = 256 / (sigma * sigma);
        for (let row = Math.max(0, Math.floor(y)-4); row < Math.min(height, y+4); row++) {
          const dy2 = (row+0.5-y)**2;
          for (let col = Math.max(0, Math.floor(x)-4); col < Math.min(width, x+4); col++) {
            const index = Math.round(((col+0.5-x)**2 + dy2) * scale);
            if (index >= weights.length) continue;
            paint((row * width + col) * 4, gain * weights[index]);
          }
        }
      }
      ctx.putImageData(image, 0, 0);
    };
  }

  // On portrait screens sample fewer columns along the same wave. Keep the
  // stagger between rows and draw the diamonds at the vertical pixel scale.
  // The resulting narrow strip fills the screen after CSS scales the canvas.
  function fitColumns(data, stretch) {
    if (stretch <= 1) return data;
    const columns = Math.ceil(halfColumns / stretch);
    let write = 0;
    for (let row = 0; row * rowLength * 4 < data.length; row++) {
      const stagger = row % 2 ? 0 : 0.5;
      for (let i = -columns; i <= columns; i++) {
        const column = halfColumns + (i + stagger) * stretch - stagger;
        if (column < 0 || column >= rowLength - 1) continue;
        const read = (row * rowLength + Math.floor(column)) * 4;
        for (let k = 0; k < 4; k++) {
          const value = mix(data[read + k], data[read + k + 4], column % 1);
          data[write++] = k === 0 ? value / stretch : value;
        }
      }
    }
    return data.subarray(0, write);
  }

  // Keep one program, vertex buffer and working array for the whole preview.
  // The presentation canvas retains a paused pose after the GL buffer clears.
  function createRenderer(canvas) {
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const gpu = Object.assign(document.createElement('canvas'), {width, height});
    let drawGL, drawPixels, data;
    try {
      drawGL = createGL(gpu);
    } catch (error) {
      console.warn('Rendering the dot study in 2D', error);
    }
    return (frame, lit = true, shape = 'diamond', stretch = 1) => {
      const diamond = shape === 'diamond';
      data = sample(frame, lit, data);
      const dots = fitColumns(data, stretch);
      let source = gpu;
      if (!drawGL || !drawGL(dots, diamond)) {
        drawGL = null;
        drawPixels ??= createPixels(ctx);
        drawPixels(dots, diamond);
        source = canvas;
      }
      if (stretch > 1) ctx.drawImage(source, 0, 0, width / stretch, height, 0, 0, width, height);
      else if (source === gpu) ctx.drawImage(gpu, 0, 0);
    };
  }
  return {width, height, first, anchor, last, fps, points, createRenderer};
})();
