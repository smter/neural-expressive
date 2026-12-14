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
      const soft = Math.max(0, (29-frame)*0.24 + x*0.022) + 8*bell((x-front)/35)*unit((30-frame)/12) + 1.8*peak;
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
  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const mark = layer(160,160), opening = layer(size,size), haze = layer(112,112);
    mark.data.set(makeMark());
    mark.upload();
    const levels = focusLevels(mark.data);
    return frame => {
      if (frame <= 0 || frame >= 133) return;
      ctx.save();
      if (frame < 50) {
        resolveMark(opening.data, levels, frame);
        halo(haze.data, frame);
        opening.upload();
        haze.upload();
        ctx.globalCompositeOperation = 'screen';
        ctx.drawImage(haze.canvas, 742,316,448,448);
        ctx.drawImage(opening.canvas, 854,428.5);
      } else {
        const {angle,y,radius,exposure} = pose(frame);
        const n = Math.min(14, Math.max(1, Math.ceil(exposure)));
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 1/n;
        ctx.translate(966 + 0.65*smooth((frame-101)/4), y+0.5);
        for (let i = 0; i < n; i++) {
          ctx.save();
          ctx.translate(0, exposure*((i+0.5)/n-0.5));
          ctx.rotate((angle+3*bell((frame-105)/2)*((i+0.5)/n-0.5))*Math.PI/180);
          const half = radius*80/65;
          ctx.drawImage(mark.canvas,-half,-half,2*half,2*half);
          ctx.restore();
        }
      }
      ctx.restore();
    };
  }
  return {pose, createRenderer};
})();
