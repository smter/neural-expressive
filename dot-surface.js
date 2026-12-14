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
      + 67 * lobe(104, 1050, 142, 219) + 56 * lobe(17, 553, 71, 130)
      + 26 * lobe(157, 237, 136, 125) - 25 * lobe(174, 426, 95, 117);
    const right = 79 * lobe(1610, 518, 119, 146) + 70 * lobe(1550, 903, 206, 331)
      + 26 * lobe(1860, 712, 108, 227) - 25 * lobe(1720, 410, 75, 125)
      - 16 * lobe(1336, 947, 88, 221);
    const shade = 37 * lobe(963, 465, 107, 69) + 22 * lobe(911, 757, 269, 306);
    const rim = 46 * lobe(0, 807, 53, 294) + 46 * lobe(1920, 817, 43, 257);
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
        // Compensate for peaks falling between pixel centers.
        const gain = light * Math.exp(0.075 / (sigma * sigma)) / 255;
        data.push(x, y, sigma, gain);
      }
    }
    return new Float32Array(data);
  }
  // Evaluate the same soft spot on the GPU and in the 2D fallback. A small
  // Gaussian keeps subpixel dots round when the browser scales the still.
  function drawGL(canvas, data) {
    const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, preserveDrawingBuffer:false});
    if (!gl) return false;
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
      out vec4 color;
      void main() {
        vec2 offset = (gl_FragCoord.xy - dotData.xy) / dotData.z;
        float light = dotData.w * exp(-0.5 * dot(offset, offset));
        color = vec4(light * vec3(0.89, 0.98, 1.0), 1.0);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(0);
    gl.uniform2f(gl.getUniformLocation(program, 'size'), width, height);
    gl.clearColor(5/255, 6/255, 8/255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.drawArrays(gl.POINTS, 0, data.length / 4);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    return !gl.isContextLost() && gl.getError() === gl.NO_ERROR;
  }

  function drawPixels(ctx, data) {
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, width, height);
    const image = ctx.getImageData(0, 0, width, height);
    for (let i = 0; i < data.length; i += 4) {
      const x = data[i], y = data[i+1], sigma = data[i+2], gain = data[i+3];
      for (let row = Math.max(0, Math.floor(y)-4); row < Math.min(height, y+4); row++) {
        for (let col = Math.max(0, Math.floor(x)-4); col < Math.min(width, x+4); col++) {
          const distance2 = (col+0.5-x)**2 + (row+0.5-y)**2;
          const light = 255 * gain * Math.exp(-0.5 * distance2 / (sigma * sigma));
          const p = (row * width + col) * 4;
          image.data[p] += light * 0.89;
          image.data[p+1] += light * 0.98;
          image.data[p+2] += light;
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  // Only two stills are needed. Cache the painted result rather than holding
  // a live animation loop or a second GPU context while the demo is running.
  const cache = new Map();
  let geometry;
  function render(canvas, lit = true) {
    if (!cache.has(lit)) {
      geometry ??= points();
      const data = lit ? geometry : geometry.slice();
      if (!lit) {
        for (let i = 0; i < data.length; i += 4) {
          data[i+2] = 0.82;
          data[i+3] = 0.58;
        }
      }
      const create = () => Object.assign(document.createElement('canvas'), {width, height});
      const gpu = create(), still = create();
      const ctx = still.getContext('2d');
      try {
        if (drawGL(gpu, data)) ctx.drawImage(gpu, 0, 0);
        else drawPixels(ctx, data);
      } catch (error) {
        console.warn('Rendering the dot study in 2D', error);
        drawPixels(ctx, data);
      }
      cache.set(lit, still);
    }
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(cache.get(lit), 0, 0);
  }
  return {width, height, points, render};
})();
