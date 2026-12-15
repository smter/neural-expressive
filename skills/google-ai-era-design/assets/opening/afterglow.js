/* Limitless v42, F134–179. All distances are in the 1920 × 1080 film plane.
   The wide flash, curved lower rim and its moving stipple have separate clocks. */
const Afterglow = (() => {
  'use strict';
  const last = 179;
  const bell = t => Math.exp(-0.5*t*t);
  const unit = t => Math.max(0, Math.min(1, t));
  const mix = (a, b, t) => a + (b-a)*t;
  function sample(keys, frame) {
    if (frame <= keys[0][0]) return keys[0];
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i-1], b = keys[i];
      if (frame <= b[0]) return a.map((v, j) => mix(v, b[j], (frame-a[0])/(b[0]-a[0])));
    }
    return keys[keys.length-1];
  }

  // Frame, vertical position of the bowl's equator, radius, near and far halo RGB.
  const bloom = [
    [134, 347,  76,  0, 26,132,  0,16,64],
    [135, 384,  91, 25, 61,181, 13,31,68],
    [136, 414, 106, 45, 99,209, 23,38,71],
    [137, 432, 110, 47,103,214, 24,38,69],
    [138, 446, 110, 54,100,198, 20,34,61],
    [140, 459, 109, 50, 89,169, 17,25,43],
    [141, 462, 109, 47, 79,147, 15,21,36],
    [143, 465, 109, 36, 63,118, 10,12,21],
    [145, 467, 109, 25, 44, 86,  6, 6, 9],
    [148, 467, 109,  8, 14, 32,  1, 1, 2],
    [150, 467, 109,  4,  6, 14,  0, 0, 0],
  ];
  // Vertical colour stops every quarter radius, from the dark crown to the
  // lower lip. Interpolate the channels before shaping the edge of the bowl.
  const tint = [
    [134, 0x062386,0x05289c,0x052ebd,0x0538ed,0x0546ff,0x0460fc,0x07b5ff,0x07eeff,0x08daff],
    [135, 0x1e3d8e,0x214ab4,0x2956e0,0x3472f9,0x46acff,0x7fdffd,0xc4fbff,0xb5fbff,0x8fdfff],
    [136, 0x274293,0x2e51b6,0x3a6bda,0x4d94f3,0x72c7fd,0xace9fd,0xe5fcff,0xedffff,0xd0ffff],
    [137, 0x254189,0x2d4faf,0x396bd3,0x5191f1,0x74c2fc,0xaae7fe,0xe4fcff,0xefffff,0xd8ffff],
    [138, 0x233d83,0x2c4fa5,0x3b6ac5,0x518ce0,0x72b9ed,0xa4daf5,0xd6ecf7,0xe8faf8,0xd4faff],
    [140, 0x22386c,0x2c4889,0x3c60a7,0x4e7abf,0x699ed2,0x8ebde7,0xb8d4f7,0xdaf3ff,0xcfeeff],
    [143, 0x1a2847,0x22315b,0x2c4376,0x3a5590,0x4a6da9,0x688ed0,0x8baff1,0xbce2ff,0xb1deff],
    [145, 0x131b30,0x192442,0x223159,0x2c4074,0x3b5696,0x5178c8,0x759bf3,0xaad7ff,0x9bd4ff],
    [150, 0x08090e,0x0c0e1e,0x111832,0x17214e,0x1f3376,0x3357b7,0x537ff2,0x93c7ff,0x88c6ff],
    [165, 0x08090e,0x0c0e1e,0x121834,0x17214e,0x1f3376,0x3357b7,0x5682f3,0x92c6ff,0x7abbff],
    [179, 0x080910,0x0c0e1d,0x111835,0x17214e,0x1f3376,0x2e58ba,0x6091f8,0x84aaff,0x6693ea],
  ].map(([frame, ...stops]) => [frame, ...stops.flatMap(c => [c>>16, c>>8&255, c&255])]);

  // Two diagonal families cross at the soft points of light. Frequencies
  // are cycles per 512 px, phases are unwrapped to prevent jumps.
  // Frame, contrast, then (x frequency, y frequency, phase) for each family.
  const weave = [
    [145, 0, 34,30,-.13, -34,33, .05],
    [150, 2, 33,30,-.20, -34,36,-.09],
    [156, 5, 31,27,-.11, -28,39,-.01],
    [159, 6, 30,26, .03, -26,41, .11],
    [165, 8, 29,26, .37, -23,42, .28],
    [168, 8, 28,26, .53, -22,42, .27],
    [174, 6, 26,28, .73, -21,42,-.02],
    [179, 6, 23,33, .75, -22,43,-.44],
  ];
  function glints(x, y, pattern, turn) {
    const [, contrast, ax, ay, a, bx, by, b] = pattern;
    const light = contrast * bell(x/40) * bell((y + x*x/195 - 5)/19);
    if (light < 0.1) return 0;
    const u = x*x/80, v = y*y/80, w = x*y/40;
    const left = ax*x + ay*y + (3-7*turn)*u - 8*v + (3-3*turn)*w;
    const right = bx*x + by*y + (7-4*turn)*u + 9*turn*v + (6-6*turn)*w;
    const p = Math.cos(2*Math.PI*(left/512+a)), q = Math.cos(2*Math.PI*(right/512+b));
    return light * (p + q + 0.53*p*q);
  }

  function layer(w, h) {
    const canvas = Object.assign(document.createElement('canvas'), {width:w, height:h});
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(w, h);
    return {canvas, data:image.data, upload:() => ctx.putImageData(image, 0, 0)};
  }

  // Sample the broad light at 1/8 resolution. A smaller blue reflection
  // moves from the right shoulder to just below the rim as the flash clears.
  function halo(data, pose, turn, frame) {
    const [, cy, , r, g, b, fr, fg, fb] = pose;
    const drift = 1.49*turn;
    const sx = 98*Math.cos(drift), sy = 31 + 76*Math.sin(drift);
    const flash = unit((frame-134)/2);
    const settle = unit((frame-169)/10);
    const spill = unit((frame-140)/10) * (27 + 58*turn - 9*settle);
    const width = 42 + 17*settle;
    // A narrow reflection follows the outer curve, passing below the
    // center around F166. Its path is shallower than the illuminated rim.
    const reflection = 58*bell((frame-166)/7.5);
    const rx = 10 + 4.6*(166-frame);
    let i = 0;
    for (let row = 0; row < 135; row++) {
      const y = row*8+4-cy;
      const nearY = bell(y/(114-17*flash)), farY = bell(y/329);
      const shade = 0.5*bell((y+96)/67);
      const spark = (1-flash)*bell((y-56)/43);
      const blueY = spill*bell((y-sy)/39);
      for (let col = 0; col < 240; col++) {
        const x = col*8+4-960;
        const near = nearY*bell(x/114)*(1-shade*bell(x/86));
        const far = farY*bell(x/329), blue = blueY*bell((x-sx)/width), early = spark*bell(x/64);
        const bounce = Math.abs(x)<160 && y>20 && y<180
          ? reflection*bell((x-rx)/39)*bell((y-111+x*x/180)/14) : 0;
        data[i++] = r*near + fr*far + (0.21+0.05*settle)*blue + 0.46*bounce;
        data[i++] = g*near + fg*far + (0.45+0.04*settle)*blue + 46*early + 0.53*bounce;
        data[i++] = b*near + fb*far + blue + 106*early + bounce;
        data[i++] = 255;
      }
    }
  }

  // The left edge stays in focus while the right blooms. The highlight
  // bends up on the flanks. Keep fractional motion inside the 2 px grid.
  function bowl(data, frame, radius, turn, texture, offset) {
    const stops = sample(tint, frame), pattern = sample(weave, frame);
    const flash = unit((frame-134)/2), slope = 1 + 9*unit((frame-137)/6);
    const clear = unit((frame-137)/12), tail = unit((frame-165)/14);
    const right = bell((frame-167)/6);
    const centerX = 191 + 3*flash - clear;
    let i = 0;
    for (let row = 0; row < 192; row++) {
      const y = row*2+1-192-offset;
      const top = unit(-y/radius), low = unit(y/radius);
      const softness = 5 + 19*top + flash*5*(1-clear) + 6*tail*low;
      const rimLight = right*bell((y-61)/13);
      const light = unit((y+14)/59)*(1-0.8*flash+0.55*clear);
      for (let col = 0; col < 192; col++) {
        const x = col*2+1-centerX;
        const distance = Math.sqrt(x*x + y*y);
        const flank = unit(x*x/8100);
        const blur = softness + slope*unit((x+10)/100)*(1-tail*0.5);
        const lip = unit((distance - radius + 29) / 35);
        const inset = lip*(6*clear+3*flash) + 9*(1-flash) + clear*(9*flank*low-3);
        const drift = 4*turn*unit(x/70) + 3*right*low*unit((x+16)/50);
        const opacity = 1/(1 + Math.exp((distance-radius+inset+drift-5-7*tail*flank*low)/blur));
        const bend = unit(x*x/4900)*bell((distance-radius+27)/13);
        const h = unit(0.5 + (y + (11+6*(1-flash))*light*bend)/(2*radius))*8;
        const j = Math.min(7, Math.floor(h)), k = j*3+1;
        const grain = texture && frame>145 ? glints(x+11, y-73, pattern, turn) : 0;
        const fade = lip*low*flash;
        const shadow = 0.14*right*unit((x+15)/50)*low;
        const sheen = rimLight*bell((x-5)/45);
        const edge = unit((distance-radius+38)/32)*flank*clear*low;
        // Convert the measured tints to screen colours over #050608.
        data[i++] = -5 + 1.02*mix(stops[k], stops[k+3], h-j)*(1-0.42*fade-0.19*edge-shadow) + grain*1.3 + 12*sheen;
        data[i++] = -6 + 1.024*mix(stops[k+1], stops[k+4], h-j)*(1-0.22*fade-0.17*edge-shadow) + grain + 5*light*bend + 9*sheen;
        data[i++] = -8 + 1.032*mix(stops[k+2], stops[k+5], h-j) + grain*0.25 + 10*light*bend + 9*sheen;
        data[i++] = opacity*unit((y+191)/32)*255;
      }
    }
  }

  function createRenderer(canvas) {
    const target = canvas.getContext('2d');
    const haze = layer(240,135), core = layer(192,192);
    const light = Object.assign(document.createElement('canvas'), {width:960, height:540});
    const ctx = light.getContext('2d');
    return (frame, texture = true) => {
      if (frame <= 133) return;
      frame = Math.min(frame, last);
      const pose = sample(bloom, frame), turn = unit((frame-150)/29);
      halo(haze.data, pose, turn, frame);
      const cy = Math.floor(pose[1]/2);
      bowl(core.data, frame, pose[2], turn, texture, pose[1]-2*cy);
      haze.upload();
      core.upload();
      // Combine the two scales first. Screen the result over the field so
      // the underlying diamonds still shine through the upper blue haze.
      ctx.drawImage(haze.canvas, 0, 0, 960, 540);
      ctx.drawImage(core.canvas, 384, cy-96);
      target.save();
      target.globalAlpha = unit(frame-133);
      target.globalCompositeOperation = 'screen';
      target.drawImage(light, 0, 0, 1920, 1080);
      target.restore();
    };
  }
  return {last, createRenderer};
})();
