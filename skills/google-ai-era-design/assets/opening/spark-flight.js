/* Limitless v42 opening. One film pixel is one unit, one frame is 1/30 s.
   The instantaneous pose and the exposure are deliberately independent. */
const SparkFlight = (() => {
  'use strict';
  const unit = t => Math.max(0, Math.min(1, t));
  const bell = t => Math.exp(-0.5*t*t);
  const mix = (a, b, t) => a + (b-a)*t;
  const smooth = t => unit(t)**2 * (3 - 2*unit(t));

  // Frame, center y, clockwise degrees, tip radius, vertical exposure in px.
  // Follow the blue tip through each quarter turn. Once it disappears inside
  // the white core the remaining angle is an estimate from the colored wake.
  const keys = [
    [ 78, 540,     0, 65,    0], [ 83, 547,     0, 65,    0],
    [ 88, 565.5,   0, 65,    0], [ 92, 589,     0, 64.5,  0],
    [ 95, 610.5,   0, 64,    0], [ 97, 622.5,   0, 63,    0],
    [ 98, 625,     0, 62.5,  0], [ 99, 622.5,   0, 62,    0],
    [100, 608.5,   0, 61,    1], [101, 576,   2.5, 67,    4],
    [102, 515.5,  12, 74,    7], [103, 427,    29, 79,   10],
    [104, 332,    52, 83.5, 10], [105, 262.5,78.5, 86,    6],
    [106, 214,   105, 87.5,  4], [107, 181,   130, 88,    3],
    [108, 158.5, 151, 88,    2], [109, 143.5, 168, 88,    1],
    [110, 135.5,178.5,88,    0], [111, 131.5,184.5,88,    0],
    [112, 130.5, 190, 88.5,  0], [114, 134, 199.5, 89,    0],
    [117, 150,   211, 90,    0], [120, 179,   224, 89,    0],
    [121, 196, 228.5, 89,    4], [122, 218.5, 234, 89,   15],
    [123, 245.5, 241, 89,   27], [124, 281,   249, 89,   44],
    [125, 321,   258, 90,   62], [126, 367,   267, 91,   75],
    [127, 414.5, 277, 92,   89], [128, 461.5, 292, 93,  113],
    [129, 534.5, 310, 94,  149], [130, 657.5, 332, 94,  184],
    [131, 840,   353, 94,  270], [132, 918,   360, 94,  110],
  ];
  // Use monotone tangents so neither the hold nor the apex overshoots
  // when the preview samples between source frames.
  function slope(i, key) {
    const a = keys[i-1], b = keys[i], c = keys[i+1];
    if (!a || !c) return 0;
    const u = (b[key]-a[key])/(b[0]-a[0]), v = (c[key]-b[key])/(c[0]-b[0]);
    return u*v > 0 ? 2*u*v/(u+v) : 0;
  }
  function pose(frame) {
    let i = 0;
    while (i < keys.length-2 && frame > keys[i+1][0]) i++;
    const a = keys[i], b = keys[i+1], dt = b[0]-a[0];
    const t = unit((frame-a[0])/dt);
    function sample(k) {
      const tangent = (1-t)*slope(i,k) - t*slope(i+1,k);
      return mix(a[k], b[k], smooth(t)) + dt*t*(1-t)*tangent;
    }
    return {y:sample(1), angle:sample(2), radius:sample(3), exposure:sample(4)};
  }

  // Four circular cuts and a small round cap on each tip. The colour field
  // uses Gaussian handles in local coordinates so it rotates with the mark.
  const handles = [
    // x, y, spread, red, green, blue
    [ -1,-43, 9,255, 60, 44], [-32,-32,15,224, 11,143], [  9,-35, 9,103,155,252],
    [-39,-19,18,254,195,  0], [-29, 13,11,217,232, 25], [ -8, -2,14,102,159,255],
    [-17,  9,11,  0,160,162], [  7,  2,12, 22,124,255], [ 16, -4,12, 54,135,253],
    [-37, 34,17,211,225,105], [ 16, 30,11, 66,133,255], [  2, 49,17, 25,184,110],
  ];
  function makeMark() {
    const size = 160, pixels = new Uint8ClampedArray(size*size*4);
    for (let j = 0; j < size; j++) {
      for (let i = 0; i < size; i++) {
        const x = i+0.5-size/2, y = j+0.5-size/2;
        const u = Math.abs(x), v = Math.abs(y);
        const side = Math.max(u, v), tip = Math.min(u, v);
        const d = side > 62 ? 3 - Math.hypot(side-62, tip) : Math.hypot(84.5-u, 84.5-v) - 84.5;
        if (d <= -0.8) continue;
        let r = 0, g = 0, b = 0, total = 0;
        for (const [cx, cy, s, red, green, blue] of handles) {
          const weight = Math.exp(-0.5*((x-cx)**2+(y-cy)**2)/(s*s));
          r += red*weight;
          g += green*weight;
          b += blue*weight;
          total += weight;
        }
        const index = (j*size+i)*4;
        pixels[index] = r/total;
        pixels[index+1] = g/total;
        pixels[index+2] = b/total;
        pixels[index+3] = 255*smooth(0.5+d/1.6);
      }
    }
    return pixels;
  }

  // A reusable focus pyramid. Three pairs of sliding box passes approximate
  // a Gaussian, resolving the yellow tip ahead of the diffuse blue front.
  // All colour channels here are premultiplied.
  const size = 224;
  function blur(src, radius, stride) {
    const dst = new Float32Array(src.length);
    const step = 4*stride, line = stride === 1 ? 4*size : 4;
    for (let i = 0; i < size; i++) {
      for (let channel = 0; channel < 4; channel++) {
        let sum = 0;
        const start = i*line+channel;
        for (let k = -radius; k < size; k++) {
          if (k+radius < size) sum += src[start+(k+radius)*step];
          if (k-radius > 0) sum -= src[start+(k-radius-1)*step];
          if (k >= 0) dst[start+k*step] = sum/(2*radius+1);
        }
      }
    }
    return dst;
  }
  const radii = [0, 1, 3, 6, 11, 17];
  function focusLevels(mark) {
    const sharp = new Float32Array(size*size*4);
    for (let i = 0; i < mark.length; i += 4) {
      const to = ((Math.floor(i/640)+32)*size+32)*4 + i%640;
      const alpha = mark[i+3]/255;
      for (let k = 0; k < 3; k++) sharp[to+k] = mark[i+k]*alpha;
      sharp[to+3] = alpha;
    }
    return radii.map(radius => {
      let data = sharp;
      if (radius) for (let pass = 0; pass < 3; pass++) data = blur(blur(data,radius,1),radius,size);
      return data;
    });
  }

  function resolveMark(data, levels, frame) {
    // The leading edge travels right while the outer bloom takes longer to clear.
    const sweep = Math.min(30, frame);
    const front = -55 + 10*sweep - 0.15*sweep*sweep;
    const quiet = unit((50-frame)/33), peak = bell((frame-11)/7);
    const gain = unit(frame/3) * quiet;
    const start = unit((frame-1)/6);
    for (let i = 0; i < size; i++) {
      const x = i+0.5-size/2;
      const reveal = unit(frame) / (1+Math.exp((x-front-1)/8));
      const soft = Math.max(0, (27-frame)*0.24 + x*0.022) + 7*bell((x-front)/35)*unit((27-frame)/14) + 1.8*peak;
      let k = 0;
      while (k < radii.length-2 && radii[k+1] < soft) k++;
      const t = unit((soft-radii[k])/(radii[k+1]-radii[k]));
      const a = levels[k], b = levels[k+1];
      const middle = bell(x/39);
      for (let j = 0; j < size; j++) {
        const y = j+0.5-size/2, p = (j*size+i)*4;
        const alpha = mix(a[p+3],b[p+3],t);
        const aperture = unit((frame+1)/3)*bell(y/(11+80*start**2));
        const light = reveal * mix(aperture,1,smooth((frame-3)/6)) * (1 + 0.86*gain*(1-alpha));
        const hot = gain * (25+68*peak) * middle * bell(y/40);
        const pin = bell((x+53)/12)*bell(y/9)*unit(frame)*unit((6-frame)/4);
        const spill = gain*bell((x+64)/10)*bell(y/7);
        data[p] = light*(mix(a[p],b[p],t) + hot*alpha*(1-0.55*unit(x/45))) + 75*pin + 33*spill;
        data[p+1] = light*(mix(a[p+1],b[p+1],t) + 1.15*hot*alpha) + 75*pin + 28*spill;
        data[p+2] = light*(mix(a[p+2],b[p+2],t) + 0.52*hot*alpha) + 14*pin;
        data[p+3] = 255;
      }
    }
  }

  function layer(width, height) {
    const canvas = Object.assign(document.createElement('canvas'), {width, height});
    const ctx = canvas.getContext('2d'), image = ctx.createImageData(width, height);
    return {canvas, data:image.data, upload:() => ctx.putImageData(image, 0, 0)};
  }

  function halo(data, frame) {
    const peak = bell((frame-11.5)/4.7), decay = unit((50-frame)/36);
    const l = unit(frame/3.5)*decay, c = unit((frame-3)/7)*decay, r = unit((frame-7)/11)*decay;
    let i = 0;
    for (let j = 0; j < 112; j++) {
      const y = (j-55.5)*4;
      const side = bell(y/47), top = bell((y+54)/47), bottom = bell((y-54)/47);
      for (let k = 0; k < 112; k++) {
        const x = (k-55.5)*4;
        const yellow = l*side*bell((x+54)/42), blue = r*side*bell((x-47)/46);
        const center = c*bell(x/33)*(1+1.04*peak);
        data[i++] = 37*yellow + 8*blue + center*(37*top + 3*bottom);
        data[i++] = 34*yellow + 20*blue + center*(10*top + 37*bottom);
        data[i++] = 12*yellow + 41*blue + center*(18*top + 17*bottom);
        data[i++] = 255;
      }
    }
  }
  // Defocus the local texture before sampling exposure along the flight path.
  // This keeps red, yellow, blue and green attached to their rotating tips.
  function soften(data, levels, frame) {
    const softness = 0.52*(frame-122)**1.6;
    let j = 0;
    while (j < radii.length-2 && radii[j+1] < softness) j++;
    const t = unit((softness-radii[j])/(radii[j+1]-radii[j]));
    const a = levels[j], b = levels[j+1];
    const intensity = 1 + 1.6*smooth((frame-122.7)/5.3);
    const white = 0.42*smooth((frame-122.6)/4.4);
    for (let i = 0; i < data.length; i += 4) {
      const add = white*mix(a[i+3], b[i+3], t);
      for (let c = i; c < i+3; c++) data[c] = intensity*mix(a[c], b[c], t) + add;
      data[i+3] = 255;
    }
  }

  // Once the tips lose definition, track the colored light around the core.
  // Each source has a local center, x/y spread and RGB intensity. Values
  // above 255 let the highlights clip together into a single white center.
  const wake = [
    [ // F123
      [  -1,  39,  29,  51,   0,   0,   0], [ -69,  34,  15,  31,  10,   2,   3],
      [ -25, -38,  33,  38,  13,   5,  14], [  39, -56,  25,  25,   6,   7,   3],
      [ -12,  59,  30,  41,  52,  18,  26], [  45,  44,  18,  47,  16,  19,   4],
    ],
    [ // F124
      [  -1,  38,  29,  52,   0,   0,  17], [ -69,  24,  13,  10,  58,  30,  36],
      [ -20, -35,  27,  37,  53,  33,  50], [  44, -36,  28,  16,  21,  34,  37],
      [ -19,  60,  32,  51,  71,  29,  29], [  38,  37,  21,  56,  43,  48,   8],
    ],
    [ // F125
      [  -4,  32,  29,  59,   0,  19,  76], [ -64,  12,  17,  12, 120,  71,  73],
      [ -18, -34,  25,  41,  96,  70,  72], [  48, -24,  25,  18,  47,  90,  91],
      [ -25,  72,  31,  58,  70,  26,  24], [  34,  36,  23,  67,  62,  63,   1],
    ],
    [ // F126
      [  -4,  10,  24,  57,   0,  68, 149], [ -59,   0,  21,  17, 168, 111, 121],
      [ -11, -29,  27,  49, 162, 123, 109], [  50, -11,  25,  22,  68, 156, 139],
      [ -27,  90,  32,  54,  62,  22,  35], [  32,  33,  26,  73,  66,  73,   7],
    ],
    [ // F127
      [  -1, -13,  29,  62, 199, 270, 314], [ -57,  -4,  22,  26, 252, 159, 172],
      [ -12,  57,  16,  31, 166, 171,  81], [  54,  13,  24,  27,  76, 212, 193],
      [ -30,  99,  28,  56,  42,  13,  20], [  39,  21,  23,  69,  66,  64,   0],
    ],
    [ // F128
      [  -1,  46,  31,  36, 261, 308, 278], [ -58,  -4,  22,  33, 269, 161, 174],
      [  -6, -41,  30,  69, 130, 161, 206], [  67,  51,  18,  34,  61, 187, 146],
      [  33,  -8,  22,  58, 138, 202, 141], [ -28,  97,  16,  31, 201, 155,  62],
    ],
    [ // F129
      [ -16,  28,  28,  52, 231, 313, 340], [ -58, -14,  21,  54, 203, 109, 115],
      [   1, -83,  32,  62, 104, 117, 145], [  43,   8,  24,  59, 158, 286, 257],
      [  40,  84,  29,  36,  95, 204, 163], [ -37, 102,  28,  31, 221, 179,  73],
    ],
    [ // F130
      [   1,  39,  36,  72, 240, 332, 330], [ -42, -23,  24,  86, 218, 135, 153],
      [  18, -99,  32,  62,  79, 116, 136], [  60,  14,  23,  62,  74, 157, 179],
      [  41, 107,  19,  41,  29,  75,  35], [ -72,  63,  20,  44, 130, 120,  43],
    ],
    [ // F131
      [   4,  43,  46, 104, 217, 262, 237], [ -31,-133,  26,  86, 116,  77, 101],
      [  23,-130,  33,  82,  67, 108, 128], [  69,  23,  23,  89,  14,  59,  95],
      [  -6, 112,  37,  53,   2,  36,  84], [ -65,  17,  26,  93, 117,  95,  65],
    ],
    [ // F132
      [   7,   9,  48,  44, 213, 153, 159], [   0, -59,  41,  34, 143, 139, 143],
      [   4,-132,  46, 108,  29,  38,  46], [  68,  13,  30,  49,  21, 148, 163],
      [   0,  82,  39,  36,  77, 175, 168], [ -61,  12,  31,  45, 188, 190, 148],
    ],
  ];
  function paintWake(layer, frame, energy) {
    const {data, canvas:{width, height}} = layer;
    const phase = Math.max(0, frame-123);
    const key = Math.min(wake.length-2, Math.floor(phase));
    const t = unit(phase-key);
    energy.fill(0);
    const horizontal = new Float32Array(width);
    wake[key].forEach((source, i) => {
      const next = wake[key+1][i];
      const [x,y,sx,sy,r,g,b] = source.map((v,k) => mix(v, next[k], t));
      for (let col = 0; col < width; col++) horizontal[col] = bell((2*col+1-width-x)/sx);
      for (let row = 0; row < height; row++) {
        const dy = 2*row+1-height;
        const strength = bell((dy-y)/sy) * unit((height-Math.abs(dy))/64);
        if (strength < 0.001) continue;
        for (let col = 0; col < width; col++) {
          const p = (row*width+col)*4, light = horizontal[col]*strength;
          energy[p] += r*light;
          energy[p+1] += g*light;
          energy[p+2] += b*light;
        }
      }
    });
    // Retain color differences in very bright regions. Red rolls off first
    // while the mark is still visible, then catches up at the floor.
    const cool = bell((frame-127.6)/0.68);
    const shoulder = 36 - 15*unit(frame-131) - 5*bell((frame-129)/0.5);
    const rolloff = [shoulder+55*cool, shoulder, shoulder-9*cool];
    for (let i = 0; i < data.length; i += 4) {
      for (let c = 0; c < 3; c++) {
        const value = energy[i+c];
        data[i+c] = value <= 215 ? value : 255 - 40*Math.exp((215-value)/rolloff[c]);
      }
      data[i+3] = 255;
    }
    layer.upload();
  }

  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const mark = layer(160,160), opening = layer(size,size), haze = layer(112,112);
    const core = layer(224,420);
    const energy = new Float32Array(core.data.length);
    mark.data.set(makeMark());
    mark.upload();
    const levels = focusLevels(mark.data);
    return frame => {
      if (frame <= 0 || frame >= 133) return;
      if (frame < 50) {
        ctx.save();
        resolveMark(opening.data, levels, frame);
        halo(haze.data, frame);
        opening.upload();
        haze.upload();
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(haze.canvas, 742,316,448,448);
        ctx.drawImage(opening.canvas, 854,428.5);
        ctx.restore();
        return;
      }
      const {angle,y,radius,exposure} = pose(frame);
      if (frame < 129) {
        ctx.save();
        const falling = frame > 122;
        const texture = falling ? opening : mark;
        if (falling) {
          soften(opening.data, levels, frame);
          opening.upload();
        }
        const n = Math.min(20, Math.max(1, Math.ceil(exposure)));
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (1-smooth((frame-126)/3))/n;
        ctx.translate(966 + 0.65*smooth((frame-101)/4), y+0.5);
        for (let i = 0; i < n; i++) {
          ctx.save();
          ctx.translate(0, exposure*((i+0.5)/n-0.5));
          ctx.rotate((angle+3*bell((frame-105)/2)*((i+0.5)/n-0.5))*Math.PI/180);
          const half = radius*texture.canvas.width/130;
          ctx.drawImage(texture.canvas,-half,-half,2*half,2*half);
          ctx.restore();
        }
        ctx.restore();
      }
      if (frame > 122) {
        paintWake(core, frame, energy);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = unit(frame-122)*unit(133-frame);
        const sink = 72*smooth(frame-132);
        ctx.drawImage(core.canvas, 742,y-420+sink,448,840);
        ctx.restore();
      }
    };
  }
  return {pose, createRenderer};
})();
