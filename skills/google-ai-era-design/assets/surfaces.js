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

  // Beyond the recorded poses, only the active light keeps moving. A
  // raised cosine joins a held pose at zero velocity and returns to it.
  function breathe(f, start, period) {
    return (1 - Math.cos(tau * Math.max(0, f-start) / period)) / 2;
  }
  function generationPose(f, waiting = false) {
    const tail = waiting ? Math.max(0, f-824) : 0;
    return {
      fill:sample(f, [[769,-0.48], [776,0.54], [783,1.08], [795,1.85]]),
      // Travel clockwise up the left cap, across the top and back under the text.
      turn:tail/120 + sample(f-tail, [[774,0.375], [782,0.48], [791,0.70], [798,0.88], [804,1], [810,1.18], [823,1.39], [835,1.49]]),
      light:waiting && f >= 824 ? 1 - 0.26*breathe(f,824,120) : smooth(f, 774, 779) * (1 - smooth(f, 824, 834)),
      width:sample(f,[[763,312],[768,312],[769,335],[770,382],[772,440],[774,476],[780,476]]),
      zoom:sample(f,[[769,1],[774,1.034],[780,1.137],[789,1.19],[803,1.223],[824,1.235]]),
    };
  }
  // The front crosses the blue surface before the trailing edge clears it.
  // Color samples run west to east, away from the label and the badges.
  const fills = [
    [766, Array(5).fill('#231d19')],
    [769, ['#334669','#232932','#201c19','#201c19','#201c19']],
    [771, ['#427bdd','#315297','#1e232c','#1b191a','#1b191a']],
    [773, ['#488aeb','#3f78ec','#274184','#1a1d24','#19171a']],
    [775, ['#3c7edc','#3c81e9','#3770eb','#24356c','#191c27']],
    [777, ['#326bdd','#3673dd','#3a7eed','#3264df','#1f3066']],
    [778, ['#3369cf','#3773df','#3979e9','#386fee','#233b84']],
    [779, ['#3567da','#356ee2','#3a81f8','#3e87f8','#3469ef']],
    [780, ['#3566df','#356be5','#3a83f6','#4193f7','#3b85f0']],
    [782, ['#357cfa','#3988fa','#47affd','#51ccfa','#51c9f4']],
    [783, ['#357afa','#3984f7','#48b3fb','#55d8fa','#58e5f7']],
    [784, ['#3272ef','#3474f7','#449df9','#4dc5fa','#53d5f7']],
    [786, ['#284690','#2c59c0','#3975fa','#4095fa','#4bb4f5']],
    [790, ['#1a2039','#1d2d56','#294698','#325fc6','#3771e1']],
    [793, ['#161821','#192038','#202b55','#263d79','#295299']],
    [799, Array(5).fill('#16161b')],
  ].map(([t,colors]) => [t,colors.map(hex => [1,3,5].map(k => parseInt(hex.slice(k,k+2),16)))]);
  function generating(c, f, waiting = false) {
    const {width:w, turn, light, zoom} = generationPose(f, waiting);
    // For an ongoing example, lift the original blue exposure back into the
    // same fixed outline. Never reset the contour position or replay the tap.
    const cycle = waiting && f>824 ? (f-824)%288 : 0;
    const wash = smooth(cycle,38,90)*(1-smooth(cycle,176,232));
    const blue = Math.max(wash, smooth(f,775,781)*(1-smooth(f,783,790)));
    const h = 140;
    c.save();
    c.scale(zoom,zoom);
    // Compensate for the camera settling as the label expands.
    c.translate(sample(f,[[767,0],[769,-4],[771,0],[778,5],[782,2],[786,0],[813,1]]),
      sample(f,[[767,0],[769,2],[771,0],[778,-4],[782,-1.3],[786,2],[793,0],[801,-1.4]]));
    const spread = Math.max(blue * (1-wash) * 10, 11*smooth(cycle,43,84)*(1-smooth(cycle,84,136)),
      9*smooth(f,774,778)*(1-smooth(f,780,785)));
    const path = new Path2D(); path.roundRect(-w/2,-h/2,w,h,h/2);
    const [x, y] = rimPoint(w, h, turn);
    Energy.softSurface(c,spread,[w*.04,0,-w*.45,0],-1.85*spread,surface => {
      const gradient = surface.createLinearGradient(-w/2,0,w/2,0);
      for (let i=0; i<5; i++) {
        const rgb = [0,1,2].map(k => {
          const keys = fills.map(([t,colors]) => [t,colors[i][k]]);
          return mix(sample(f,keys),sample(782,keys),wash);
        });
        gradient.addColorStop(i/4,`rgb(${rgb.join(',')})`);
      }
      surface.fillStyle = gradient; surface.fill(path);
      // The lit side of the fill is refracted with it and follows the tip.
      if (spread >= .25) {
        surface.save(); surface.clip(path);
        const glint = stops(surface.createRadialGradient(x,y,0,x,y,w*.56),['#77baff','#45aaffaa','#47a8ff00']);
        surface.strokeStyle = glint; surface.lineWidth = 18; blur(surface,5);
        surface.globalAlpha *= clamp(spread/10); surface.stroke(path); surface.restore();
      }
    });
    // The blue crest narrows as it crosses the cap. Keep it just inside
    // the softened edge and let it dissolve before the dark trace returns.
    const crest = smooth(f,774,778)*(1-smooth(f,787,792));
    if (crest > 0) {
      c.save();
      const [cx,cy] = rimPoint(w,h,turn-.071);
      const edge = c.createRadialGradient(cx,cy,0,cx,cy,w*.60);
      c.strokeStyle = stops(edge,['#48b4ff','#4597ffde','#3888ff00']);
      c.globalCompositeOperation = 'screen';
      c.globalAlpha *= crest*(.90-.35*blue);
      c.lineWidth = 8; blur(c,3.35); c.stroke(path); c.restore();
    }
    const intensity = light * (1 - Math.max(.95*blue, .61*smooth(f,774,778)*(1-smooth(f,782,786))));
    // Project a soft exposure onto an unbroken contour. Keep the glyphs out of the filter.
    c.save(); c.strokeStyle = '#75aaff'; c.lineWidth = 2; blur(c,0.95);
    c.globalAlpha *= intensity * 0.095; c.stroke(path); c.restore();
    // Offset the gradient outwards so the opposite straight edge stays dark.
    const nx = x - Math.max((h-w)/2, Math.min((w-h)/2, x));
    const g = stops(c.createRadialGradient(x+nx, 2*y, 70, x+nx, 2*y, 224), ['#98baff','#518dfadc','#5387ff00']);
    c.save(); c.strokeStyle = g;
    const base = c.globalAlpha * intensity;
    for (const [line, radius, alpha] of [[24,13,0.65],[10,5.5,0.81],[3,1.45,0.82]]) {
      blur(c, radius); c.lineWidth = line; c.globalAlpha = base * alpha; c.stroke(path);
    }
    // Soft, closely spaced glints share the same travelling footprint.
    blur(c, 2.2); c.fillStyle = '#c0dbff';
    for (let i = -12; i <= 12; i++) {
      const [px, py] = rimPoint(w, h, turn + i * 0.009);
      c.globalAlpha = base * 0.15 * (1 - Math.abs(i)/13);
      c.beginPath(); spark(c, px, py, 4.5); c.fill();
    }
    c.restore();
    const t = sample(f,[[767,0],[769,.08],[770,.53],[771,.75],[772,.94],[773,1]]);
    const ink = sample(f,[[767,44],[769,50],[771,51],[773,49],[778,46]]);
    c.save(); c.letterSpacing = '0.78px';
    label(c, f < 770 ? 'Generate' : 'Generating', -62*t, -0.2, ink, f < 770 ? '#ffeab9' : '#fafbff','center',350);
    c.restore();
    // Each departing badge slips behind its neighbour. Keep a dark seam
    // between white disks so their count stays clear at small sizes.
    const shift = (1-wash)*sample(f, [[770,-1],[772,-0.59],[776,-0.18],[780,0],[789,0],
      [792,0.56],[795,0.74],[800,1],[807,1],[811,1.55],[815,1.92],[818,2]]);
    for (let i=-2; i<=2; i++) {
      const u = i+shift;
      const alpha = smooth(f,771,772)*smooth(f,775-3.6*i,776.6-3.6*i) * smooth(u,-0.51,-0.12) * (1-smooth(u,2.04,2.63));
      if (alpha <= 0) continue;
      c.save();
      c.translate(100+u*31+sample(f,[[771,4],[774,9],[778,0]]),0);
      c.scale(1.075,1.075); c.globalAlpha *= alpha;
      const disk = panel(c,0,0,34,34,17,'#fcfdff');
      c.lineWidth = 1.6; c.strokeStyle = f < 792 || blue > .4 ? '#5196ee' : '#151822'; c.stroke(disk);
      badge(c,i);
      c.restore();
    }
    c.restore();
  }

  function badge(c, index) {
    if (index >= 0) {
      Marks.draw(c,['Gmail','Photos','Calendar'][index],0,0,19);
    } else if (index === -1) {
      for (let i=0;i<12;i++) {
        c.rotate(tau/12); panel(c,0,-6,4,5,1,'#d88236');
      }
      panel(c,0,0,15,15,7.5,'#f2a450');
      panel(c,5,2,12,6,3,'#f7e3cf'); panel(c,6,0,7,7,3.5,'#f7e3cf');
    } else {
      panel(c,0,-1,18,13,6,stops(c.createLinearGradient(0,-8,0,5),['#3275b9','#173971']));
      line(c,[[-4,3],[-4,6],[-1,4]],2.6,'#173971');
      c.beginPath(); c.arc(0,-4,4.4,0.65,2.5); c.lineWidth = 1; c.strokeStyle = 'white'; c.stroke();
    }
  }

  function line(c, pts, width, color) {
    c.beginPath();
    for (const [x, y] of pts) c.lineTo(x, y);
    c.lineCap = c.lineJoin = 'round'; c.lineWidth = width;
    c.strokeStyle = color; c.stroke();
  }
  function microphone(c, x, y, size, color) {
    c.save(); c.translate(x, y); c.scale(size / 40, size / 40);
    c.strokeStyle = color; c.lineWidth = 2.8;
    c.beginPath(); c.roundRect(-7, -19, 14, 24, 7); c.stroke();
    c.beginPath(); c.arc(0, -2, 13, 0, Math.PI); c.stroke();
    line(c, [[0, 11], [0, 19]], 2.8, color); c.restore();
  }
  function tools(c, x, y, size, color) {
    line(c, [[x-size, y], [x+size, y]], 0.145*size, color);
    line(c, [[x, y-size], [x, y+size]], 0.145*size, color);
    [0.46, 0.96, 0.32].forEach((h, i) => {
      const a = -x + (i - 1) * size * 0.62;
      line(c, [[a,y-h*size], [a,y+h*size]], 0.16*size, color);
    });
  }

  // Staggered rows stay registered. Moving ridges modulate both the footprint
  // and exposure, leaving empty troughs even in the brightest part of a wave.
  function diamonds(c, cx, cy, w, h, pitch, phase, color, depth) {
    const bands = Array.from({length:10}, () => new Path2D());
    const dy = pitch * 0.52;
    for (let j = 0; j <= h/dy; j++) {
      const v = j*dy/h;
      const bend = Math.sin(8*v + phase) * 0.9;
      for (let i = 0; i <= w/pitch; i++) {
        const u = (i + 0.5*(j&1)) * pitch/w;
        const wave = Math.sin(14*u + 8*v + bend + phase);
        const x = cx + (u-0.5)*w + pitch * (bend + wave*0.34);
        const y = cy + (v-0.5)*h + pitch * Math.cos(10*u - phase + wave);
        const fold = Math.cos(16*u - 7*v + 2*wave - phase);
        const d = clamp(depth(x, y) * (0.64 + 0.31*fold + 0.19*wave));
        if (d < 0.085) continue;
        spark(bands[Math.round(d*9)], x, y, pitch*(0.06 + 0.34*d));
      }
    }
    c.save(); c.fillStyle = color;
    const opacity = c.globalAlpha;
    bands.forEach((path, i) => {
      c.globalAlpha = opacity * (0.1 + 0.1*i); c.fill(path);
    });
    c.restore();
  }
  function phonePose(f) {
    return {
      zoom:sample(f, [[891,1.31], [894,1.16], [898,1.065], [902,1.012], [910,0.942], [915,0.915], [929,0.855]]),
      rise:sample(f, [[891,355], [894,275], [897,117], [900,56], [903,23], [906,6], [909,2], [914,0]]),
      greeting:sample(f, [[891,-64],[892,-64],[893,-68],[894,-94],[895,-127],[896,-151],[897,-166],[898,-181],[900,-196],[904,-215],[910,-218],[929,-218]]),
      hue:smooth(f, 901, 925), phase:(f-891)*0.092, light:smooth(f, 894, 905),
    };
  }
  function keyboard(c, top) {
    c.save(); c.translate(0, top);
    panel(c, 0, 193, 480, 386, 30, '#0a0f1ceb');
    function key(text, x, y, w = 41, size = 26) {
      panel(c, x, y, w, 52, 8, '#28282c');
      label(c, text, x, y+1, size, '#dfdde4');
    }
    ['qwertyuiop','asdfghjkl','zxcvbnm'].forEach((row, j) => {
      [...row].forEach((letter, i) => key(letter, (i-(row.length-1)/2)*46, 52+j*64));
    });
    key('',-204,180,52); key('',204,180,52);
    MaterialGlyphs.draw(c,'shift',-204,180,29,'#dfdde4');
    MaterialGlyphs.draw(c,'backspace',204,180,28,'#dfdde4');
    key('ABC',-176,244,109,19); key('',0,244,226); key('',176,244,109);
    MaterialGlyphs.draw(c,'keyboard_return',176,244,30,'#dfdde4');
    MaterialGlyphs.draw(c,'sentiment_satisfied',-177,315,37,'#fff'); microphone(c, 177, 315, 28, '#fff'); c.restore();
  }
  function phone(c, f, trip) {
    const {zoom, rise, greeting, hue, phase, light} = phonePose(f);
    const tint = `hsl(${345-92*hue} 78% 71%)`;
    c.save();
    c.globalAlpha *= (0.27+light*0.35)*smooth(f,891,896);
    diamonds(c, 0, 60, 1150, 1030, 19, phase, tint,
      (x, y) => clamp(1.52 - Math.abs(x)/489) * clamp(1.24 - Math.abs(y-25)/536));
    c.restore();
    c.save(); c.scale(zoom,zoom);
    c.globalAlpha *= sample(f,[[891,0.29],[892,0.82],[893,1]]);
    const glass = panel(c, 0, 0, 504, 1040, 78, '#060509');
    c.strokeStyle = `hsl(${345-92*hue} 35% 23%)`; c.lineWidth = 2; c.stroke(glass);
    c.clip(panel(c, 0, -14, 478, 984, 67, '#09090c'));
    c.save(); c.globalAlpha *= smooth(f,892,898);
    panel(c, 0, -474, 480, 63, 0, '#020203');
    panel(c, 0, -473, 30, 30, 15, '#101013');
    label(c,'9:30',-183,-473,17);
    MaterialGlyphs.draw(c,'signal_cellular_alt',139,-473,24,'#fff');
    MaterialGlyphs.draw(c,'wifi',166,-473,23,'#fff');
    c.save(); c.translate(197,-473); c.rotate(Math.PI/2);
    MaterialGlyphs.draw(c,'battery_full',0,0,26,'#fff'); c.restore();
    for (const x of [-198,198]) panel(c,x,-405,54,54,27,'#19191b');
    MaterialGlyphs.draw(c,'menu',-198,-404,36,'#e1dfe1');
    MaterialGlyphs.draw(c,'edit',198,-405,33,'#e1dfe1');
    c.restore();
    c.save(); c.letterSpacing = '0.55px';
    if (!trip?.hasReply) {
      label(c, 'Hi Jordan, what’s on',-4,greeting,35); label(c, 'your mind?',-4,greeting+45,35);
    }
    c.restore();
    const y = 43 + rise;
    c.save(); c.globalAlpha *= light;
    pool(c, 0, y, 506, 186, '#922969', 0.83*(1-hue));
    pool(c, 0, y, 492, 194, '#484fb0', 0.81*hue);
    pool(c, 171*Math.sin(phase), y-28, 262, 163, '#b053ab', 0.44);
    c.globalAlpha *= 0.17+0.48*hue;
    diamonds(c, 0, y-20, 554, 302, 10, phase, tint,
      (x, b) => clamp(1.2 - Math.abs(b-y+20)/141));
    c.restore();
    panel(c, 0, y, 438, 93, 47, '#0f070fed');
    pool(c, -36, y+20, 326, 93, '#81203e', light * 0.72 * (1-hue));
    pool(c, 0, y, 240, 54, '#3c2468', 0.4*hue);
    const g = stops(c.createLinearGradient(-135,0,63,0), ['#ffffff00','#ffffff90','#ffffff00']);
    line(c, [[-135,y-46],[63,y-46]], 1.7, g);
    tools(c,-176,y,11,'#f1e2ec');
    if (!trip) label(c, 'Ask Gemini', -140,y+1,20,'#b7aab7','left');
    microphone(c, 114, y, 23, '#f4eff9');
    c.globalAlpha *= smooth(f,894,898);
    keyboard(c, y+62+14*(1-smooth(f,897,902))); c.restore();
  }

  // A clipped contour gives an inward falloff that follows the host radius.
  function inside(c, path, gradient, radius, amount = 1) {
    if (amount <= 0) return;
    c.save(); c.clip(path); c.strokeStyle = gradient;
    const alpha = c.globalAlpha * clamp(amount);
    for (const [width, softness, gain] of [[1.2,0.68,0.8],[0.58,0.27,0.74],[0.09,0.055,0.8]]) {
      blur(c, radius*softness); c.lineWidth = radius*width; c.globalAlpha = alpha*gain;
      c.stroke(path);
    }
    c.restore();
  }
  function createPose(f) {
    const drift = breathe(f, 1153, 108);
    return {
      width:sample(f, [[1119,290],[1126,376],[1134,380],[1145,402],[1153,456]]),
      bottom:smooth(f,1119,1133), top:smooth(f,1126,1146) - drift*0.22,
      hotspot:drift*0.37 + sample(f, [[1120,0.32],[1132,-0.46],[1146,-0.17],[1153,-0.06]]),
    };
  }
  function create(c, f) {
    const {width:w, bottom, top, hotspot} = createPose(f);
    const h = w*0.62;
    const path = panel(c, 0, 0, w, h, h/2, '#15161c');
    inside(c, path, stops(c.createLinearGradient(0,-h/2,0,h/2),
      ['#3964b922','#4673ce80','#80b5ff']), 0.26*h, bottom);
    const g = stops(c.createRadialGradient(w*hotspot,-h*0.5,0,w*hotspot,-h*0.5,w*0.8),
      ['#729fff','#527de8a0','#4a81db00']);
    inside(c, path, g, 0.22*h, top);
    c.save(); c.globalAlpha *= smooth(f,1119,1138);
    label(c, 'Create',0,3,w*0.155,'#f6f6fa'); c.restore();
  }

  function clockPose(f) {
    return {
      zoom:sample(f, [[1154,0.84],[1162,0.95],[1179,1.03],[1186,1.14]]),
      x:sample(f, [[1154,0],[1164,-9],[1171,2],[1186,3]]),
      energy:0.22*breathe(f,1186,82) + sample(f, [[1154,0.34],[1159,0.85],[1169,1],[1180,0.74],[1186,0.78]]),
      signal:smooth(f,1154,1166),
    };
  }
  function clock(c, f, trip) {
    const {zoom, x, energy, signal} = clockPose(f);
    c.save(); c.scale(zoom, zoom);
    const face = panel(c,0,0,480,480,240,'#15151b');
    c.clip(face);
    c.save(); c.globalAlpha *= signal;
    for (let i = 0; i < 60; i++) {
      c.save(); c.rotate(i*tau/60);
      if (i%5 === 0) {
        label(c,String(i).padStart(2,'0'),0,-229,19,'#d0d0d8','center',500);
        if (i === 0) {
          c.fillStyle='#515158';
          c.fill(new Path2D('M-13 -201 H13 Q21 -201 16 -194 L4 -178 Q0 -173 -4 -178 L-16 -194 Q-21 -201 -13 -201Z'));
        } else if (i%15 === 0) panel(c,0,-187,30,30,15,'#595962');
        else panel(c,0,-191,11,25,5.5,'#4e4e57');
      } else panel(c,0,-228,3,13,1.5,'#292932');
      c.restore();
    }
    let hands = [[-114,-71],[151,-88]];
    if (trip?.departure) {
      const [h,m] = trip.departure.split(':').map(Number);
      hands = [(h+m/60)/12,m/60].map((turn,i) => {
        const length = i ? 175 : 134;
        return [length*Math.sin(turn*tau),-length*Math.cos(turn*tau)];
      });
    }
    for (const [dx,dy] of hands) {
      line(c,[[0,0],[dx,dy]],21,'#e6e6ec');
      line(c,[[dx*.25,dy*.25],[dx,dy]],8.5,'#14141b');
    }
    panel(c,0,0,47,47,24,'#ebebef');
    const seconds = stops(c.createLinearGradient(0,0,118,195),['#83838d','#565766','#343c57']);
    line(c, [[0,0],[119,195]], 2.6, seconds);
    panel(c,0,0,21,21,11,'#696972'); c.restore();
    // The dial catches broad reflected light. No texture crosses the voice glyph.
    pool(c,x,258,336,273,'#202b55',.95);
    pool(c,x,251,252,energy*79+100,'#3059b7',energy);
    pool(c,x,247,182,93,'#4c98fa',energy);
    pool(c,x,247,159,59,'#99d8ff',energy);
    pool(c,x,241,94,21,'#d8f7ff',.9*signal);
    c.globalAlpha *= signal;
    for (let i=-2; i<=2; i++) {
      const h = [26,14.5,3.2][Math.abs(i)]*(1+.09*Math.sin((f-1166)*.39+i));
      line(c,[[i*11.5,145-h],[i*11.5,145+h]],5.4,'#fff');
    }
    c.restore();
  }

  function packingPose(f) {
    return {
      zoom:sample(f, [[1187,0.91],[1198,0.98],[1215,1.035]]),
      // Horizontal centroid of blue excess, relative to the shot centre.
      x:-96*breathe(f,1215,120) + sample(f, [[1187,158],[1190,120],[1194,78],[1209,66],[1212,82],[1215,158]]),
      spread:0.59*breathe(f,1215,120) + sample(f, [[1187,0.12],[1190,0.64],[1195,0.91],[1209,1],[1215,0.36]]),
      rows:Array.from({length:8}, (_, i) => smooth(f,1189+i*1.9,1199+i*1.9)),
    };
  }
  const supplies = ['Base Layers','Hiking Boots','Camera','Water Bottle','Snacks','Eye Protection','Sleeping Bag','Batteries'];
  function packing(c, f, trip) {
    const {zoom, x, spread, rows} = packingPose(f);
    c.save(); c.scale(zoom,zoom);
    const card = panel(c,0,0,564,786,78,'#16161c');
    c.clip(card);
    const floor = stops(c.createLinearGradient(0,24,0,396),['#375ba000','#5d8bfa45','#689aff']);
    inside(c,card,floor,102,spread);
    const right = stops(c.createRadialGradient(284,362,0,284,362,370),['#81adff','#5482f49c','#3f6dce00']);
    inside(c,card,right,87,0.9);
    pool(c,x,415,217+300*spread,87,'#6eabff',0.75);
    c.save(); c.globalAlpha *= 0.32;
    diamonds(c,0,343,605,160,9,(f-1187)*0.11,'#a2caff',
      (u,v) => clamp((v-264)/148)*clamp(1.3-Math.abs(u-x)/410));
    c.restore();
    const fg = '#eff5ff';
    c.save(); c.globalAlpha *= smooth(f,1187,1195);
    c.strokeStyle = fg; c.lineWidth = 2.6;
    c.beginPath(); c.arc(-211,-313,19,0.18,4.5); c.quadraticCurveTo(-213,-310,-192,-310); c.stroke();
    c.beginPath(); spark(c,-202,-330,6); spark(c,-193,-319,4); c.fillStyle = fg; c.fill();
    for (let j=-1;j<=1;j++) panel(c,215,-316+j*13,4,4,2,fg);
    label(c,'Packing list',-231,-220,49,fg,'left'); c.restore();
    supplies.forEach((name,i) => {
      const y = -121+i*62;
      c.save(); c.globalAlpha *= rows[i];
      c.beginPath(); c.arc(-217,y,13,0,tau); c.strokeStyle = fg; c.lineWidth = 2; c.stroke();
      if (trip?.items[i].packed) {
        line(c,[[-224,y],[-218,y+6],[-208,y-6]],3,'#95ffe4');
        c.globalAlpha *= .52;
      }
      label(c,name,-182,y+1,32,fg,'left');
      if (i === 0 || i === 2) MaterialGlyphs.draw(c,'star',214,y+1,45,fg);
      c.restore();
    });
    c.restore();
  }

  function focus(c, f) {
    Energy.capsule(c, 0, 0, f);
  }

  // Track a row as it moves down the artboard. The active band travels in
  // the opposite direction, stretching successive dots into horizontal bars.
  // Frame, fractional row at the centre, local pitch, dot diameter and
  // distance in rows to the most stretched part of the signal.
  const rows = [
    [1350,4.491,79,34,4.95], [1352,4.544,84,36,4.68], [1354,4.647,93,40,4.42],
    [1357,4.745,107,45,3.76], [1361,4.770,125,52,3.23], [1365,4.717,140,58,2.72],
    [1369,4.606,153,64,2.25], [1373,4.443,166,71,1.9], [1377,4.234,179,77,1.62],
    [1381,3.972,191,84,1.37], [1385,3.669,204,92,1.17], [1389,3.307,215,101,1],
    [1393,2.885,231,111,0.88], [1397,2.415,249,123,0.71], [1401,1.853,261,136,0.59],
    [1404,1.369,272,149,0.53], [1407,0.810,294,167,0.45], [1410,0.164,321,190,0.38],
    [1412,-0.33,344,213,0.37], [1414,-0.897,355,243,0.33],
  ];
  function pulsePose(f) {
    const value = k => sample(f, rows.map(a => [a[0],a[k]]));
    const phase = value(1), pitch = value(2), size = value(3), wave = value(4);
    const marks = [];
    for (let i=-1; i<=16; i++) {
      const j = i - phase;
      const y = pitch * (j - 0.034*j*j - 0.007);
      if (y < -725 || y > 725 || j > 12) continue;
      const height = Math.min(size * Math.exp(-(0.14 + 0.062*smooth(f,1404,1414))*j), pitch*(1-0.068*j)*0.76);
      const amount = clamp(1.11 - 0.266*(j-wave)**2);
      // The leading row exits alone. Its apparent growth outpaces its stretch.
      const stretch = i === -1 ? sample(f, [[1407,0],[1410,0.2],[1414,0.56]]) : amount;
      marks.push({y, height, width:height*(1+stretch), amount:stretch});
    }
    return marks;
  }
  function pulse(c, f) {
    for (const {y, width, height, amount} of pulsePose(f)) {
      const color = `rgb(13 ${mix(198,222,amount)} ${mix(161,250,amount)})`;
      panel(c,0,y,width,height,height/2,color);
    }
  }

  function dockPose(f) {
    return {
      width:sample(f, [[1415,310],[1418,562],[1424,738],[1435,791],[1470,804]]),
      top:1 - smooth(f,1415,1433),
      floor:0.18*breathe(f,1470,78) + sample(f, [[1415,0.25],[1424,0.78],[1443,1],[1452,0.98],[1470,0.52]]),
      inward:smooth(f,1452,1470) - 0.15*breathe(f,1470,78), phase:(f-1415)*0.085,
    };
  }
  // These four monochrome app shortcuts use the disc as negative space.
  // Local origin is the upper left of a 160-unit square inside the disc.
  const shortcutsPath = [
    'M40 31C5 85 65 153 114 137C64 105 54 81 40 31Z M45 35C42 20 60 15 67 27L76 46Q80 55 71 59L56 66Z M86 110L98 98Q105 91 114 99L127 113C136 124 123 139 111 130Z',
    'M25 76C12 48 30 22 61 22H96Q115 22 126 39Q118 33 100 33H65C41 33 26 50 25 76Z M67 38H105A36 36 0 0 1 105 110H84V136Q84 141 79 137L41 99C18 76 37 38 67 38Z',
    'M32 45A59.5 59.5 0 0 1 128 45H80Q57 45 46 70Z M107 57H135A59.5 59.5 0 0 1 88 139L111 98Q123 76 107 57Z M87 116L74 139A59.5 59.5 0 0 1 26 57L49 98Q60 119 87 116Z M104 80A24 24 0 1 1 56 80A24 24 0 1 1 104 80Z',
    'M21 47Q21 36 33 36H51L61 26Q63 24 66 24H94Q98 24 100 26L110 36H129Q140 36 140 47V120Q140 131 129 131H32Q21 131 21 120Z M110 83A30 30 0 1 1 50 83A30 30 0 1 1 110 83Z M98 83A18 18 0 1 1 62 83A18 18 0 1 1 98 83Z M129 53A6 6 0 1 1 117 53A6 6 0 1 1 129 53Z'
  ];
  function shortcuts(c) {
    shortcutsPath.forEach((d,i) => {
      c.save(); c.translate((i-1.5)*237,-148);
      panel(c,0,0,149,149,75,stops(c.createLinearGradient(0,-75,0,75),['#36a599ee','#47c5b7ee']));
      c.scale(.623,.623); c.translate(-80,-80);
      c.fillStyle='#002f2c'; c.fill(new Path2D(d),'evenodd');
      c.restore();
    });
  }
  function cornerLight(c,phase,floor) {
    // Tilt the rows toward the bezel. The two edges travel out of phase.
    c.save(); c.globalAlpha*=floor*.65; blur(c,.72);
    for(const sign of [-1,1]) {
      c.save(); c.scale(sign,1);
      const bands = Array.from({length:8}, () => new Path2D());
      for(let row=0;row<42;row++) {
        for(let col=0;col<77;col++) {
          const u=col/76, v=row/41;
          const a=phase*sign+u*7+v*3;
          const x=50+480*u+11*Math.sin(a)+13*v;
          const y=196+243*v-228*u**4+19*Math.sin(a+u*8)+17*Math.cos(phase*.52+v*4);
          const strength=smooth(v,0,.38)*clamp((.65+v*.65)*(.51+.23*Math.sin(a)+.51*u)*smooth(y,136-146*u,267-102*u));
          if (strength>.08) spark(bands[Math.floor(strength*7)],x,y,1+strength*2.85);
        }
      }
      bands.forEach((path,i)=>{ c.fillStyle=`rgba(220,255,255,${(i+1)/8})`; c.fill(path); });
      c.restore();
    }
    c.restore();
  }
  function dock(c, f, controls = true) {
    const {width:w, top, floor, inward, phase} = dockPose(f);
    c.save();
    diamonds(c,0,204,1230,490,14,phase,'#4aa69c',
      (x,y) => clamp(1-Math.abs(y-250-80*Math.sin(x*0.01+phase))/162)*0.3);
    const glass = panel(c,0,-242,1070,1080,158,'#010b0c');
    c.strokeStyle = '#15413e'; c.lineWidth = 2; c.stroke(glass);
    const screen = panel(c,0,-254,1032,1044,139,'#03181b');
    c.clip(screen);
    pool(c, 382,-110,405,567,'#097f7b',0.81);
    pool(c,-195,-19,729,517,'#004e68',0.72);
    const wall = stops(c.createLinearGradient(0,-458,0,268),['#0d706100','#66d8d5b8','#b4ffff']);
    inside(c,screen,wall,162,floor);
    pool(c, 0,293,870,138,'#92fdf6',floor*0.75);
    cornerLight(c,phase,floor);
    shortcuts(c);
    const y = 65;
    // A shallow ridge is visible in the gap before the top light folds inward.
    pool(c, -162+184*Math.sin(phase), y-115, 280, 56, '#78ffe0', 0.035+0.2*top);
    diamonds(c,0,-49,824,152,10,phase,'#86e7d7', (x,b) =>
      clamp(1-Math.abs(b+51+13*Math.sin(phase+x/90))/37) * (.065+.37*top));
    c.save(); blur(c,18);
    panel(c,0,y,w+12,210,105,'#032e28f2'); c.restore();
    const input = panel(c,0,y,w,199,100,'#04272124');
    inside(c,input,stops(c.createLinearGradient(0,y-100,0,y+100),
      ['#abfced','#4a958e44','#588c8c00']),32,top*0.72+0.018);
    inside(c,input,'#8adbd2',52,0.14*inward);
    c.save(); c.clip(input); c.globalAlpha *= inward * 0.24;
    diamonds(c,-212,y+79,376,112,11,phase,'#99f9ec',
      (x,b) => clamp(1-Math.hypot((x+225)/196,(b-y-100)/77)));
    c.restore();
    if (controls) {
      c.save(); c.globalAlpha *= smooth(f,1415,1422); c.scale(w/804,1);
      tools(c,-308,y,21,'#d8fff9'); label(c,'Ask Gemini',-235,y,43,'#b0bfbf','left');
      c.restore(); voiceLight(c,f,y);
    }
    panel(c,0,201,250,9,5,'#d4fff9ae'); c.restore();
  }

  function micPose(f) {
    const t = smooth(f,1415,1426);
    return {radius:mix(39,64,t), alpha:mix(0.26,1,t), x:0.23*dockPose(f).width};
  }
  function voiceLight(c, f, y) {
    const {radius:r, alpha, x} = micPose(f);
    c.save(); c.globalAlpha *= alpha;
    pool(c,x,y-8,1.54*r,1.54*r,'#30d7ce',0.44); blur(c,4);
    const path = panel(c,x,y,r*2,r*2,r,stops(c.createLinearGradient(0,y-r,0,y+r),
      ['#298f7800','#198c8475','#18847edf']));
    c.clip(path);
    pool(c,x,y+17,r*0.95,r*1.5,'#34af95',0.27);
    blur(c,0); microphone(c,x,y,47,'#c9f4e9'); c.restore();
  }

  function taskPose(f) {
    return {
      zoom:sample(f,[[1471,0.756],[1475,0.84],[1482,0.91],[1490,0.966],[1503,1]]),
      left:sample(f,[[1471,-292],[1477,-197],[1484,-126],[1492,6],[1503,105]]),
      right:sample(f,[[1471,231],[1475,303],[1482,377],[1503,377]]),
      hotspot:-224*breathe(f,1503,96) + sample(f,[[1471,311],[1480,256],[1493,236],[1503,182]]),
    };
  }
  function task(c, f, trip) {
    const {zoom, left, right, hotspot} = taskPose(f);
    // The bottom edge arrives first. The text plane straightens above it.
    const lift = sample(f,[[1471,16],[1475,10],[1483,6],[1493,2],[1503,0]]);
    c.save(); c.translate(0,-lift/2); c.scale(zoom,zoom + lift/412);
    const phase = (f-1471)*0.122;
    const edge = stops(c.createLinearGradient(0,-207,0,206),['#34676013','#132824','#55b9be']);
    c.save(); blur(c,23); panel(c,0,1,858,434,85,edge); c.restore();
    c.save(); blur(c,6); panel(c,0,6,824,404,74,'#10201dea'); c.restore();
    c.save(); c.clip(panel(c,0,0,826,412,68,'#00000000'));
    pool(c,0,168,402,271,'#57c4cd',0.65); c.restore();
    pool(c,hotspot,205,172,31,'#8cffee',0.84);
    pool(c,12,205,350,16,'#a0faff',0.52);
    c.save(); blur(c,5);
    const hull = panel(c,0,-2,826,416,68,'#00000000');
    c.strokeStyle = stops(c.createLinearGradient(0,-202,0,204),['#75a29c00','#7cbbb73b','#9affffde']);
    c.lineWidth = 8; c.stroke(hull); c.restore();
    diamonds(c,0,133,977,416,9,phase,'#93e9e7',(x,y) => {
      const bend = Math.hypot(Math.max(0,Math.abs(x)-344),Math.max(0,y-138));
      const envelope = 0.28+0.77*Math.exp(-(((x-hotspot)/140)**2))+0.15*Math.cos(x/48-phase);
      return clamp(1-Math.abs(bend-68)/62)*envelope*clamp((y+38)/244);
    });
    c.save(); c.globalAlpha *= 0.2;
    diamonds(c,138,297,671,209,14,phase,'#6ed9d5',
      (x,y) => clamp(1-Math.hypot((x-128)/280,(y-224)/123))); c.restore();
    panel(c,-331,-120,86,86,43,'#fff');
    c.beginPath(); spark(c,-331,-120,24);
    c.fillStyle = stops(c.createConicGradient(0,-331,-120),['#3079f6','#14c785','#f8c334','#ee5f60','#4b7df8']); c.fill();
    panel(c,329,-120,70,70,35,'#ffdc14');
    line(c,[[312,-102],[345,-136],[321,-136]],8,'#071d26');
    line(c,[[345,-136],[345,-112]],8,'#071d26');
    c.letterSpacing = '1px';
    label(c,'Preparing your trip in Expedia',-255,-140,31,'#f2fff9','left',500);
    c.letterSpacing = '1.3px';
    label(c,trip?.stopped ? 'Guide search stopped' : 'Searching for snowshoe guides',-255,-92,29,'#d7e3de','left');
    label(c,trip?.stopped ? 'Your plan is saved here.' : 'in Fairbanks…',-255,-52,29,'#d7e3de','left');
    if (f <= 1503) {
      line(c,[[-377,40],[left-26,40]],3,'#546361');
      if (right<350) line(c,[[right+26,40],[377,40]],3,'#546361');
      line(c,[[left,40],[right,40]],12,'#8a9c98');
    } else {
      // Wrap the indeterminate segment through the left edge as it leaves.
      const shift = (f-1503)*9 % 754;
      line(c,[[-377,40],[377,40]],3,'#546361');
      for (const offset of [shift-754,shift]) {
        const x = Math.max(-377,left+offset), end = Math.min(377,right+offset);
        if (end > x) line(c,[[x,40],[end,40]],12,'#8a9c98');
      }
    }
    c.letterSpacing = '0.6px';
    for (const x of [-201,201]) {
      const path = panel(c,x,128,358,87,44,'#011b1b26');
      c.lineWidth = 1.5; c.strokeStyle = '#708c865e'; c.stroke(path);
      label(c,x<0 ? (trip?.stopped ? 'Resume task' : 'Stop task') : 'View progress',x,129,30,'#65d7bf','center',500);
    }
    c.restore();
  }

  function watchPose(f) {
    const diameter = sample(f,[[1504,640],[1508,610],[1516,574],[1524,550],[1536,526]]);
    const baseline = sample(f,[[1504,742],[1505,738],[1507,701],[1510,655],[1512,628],[1516,595],[1520,572],[1524,558],[1530,544],[1536,539]]);
    const messageY = sample(f,[[1504,-126],[1507,-171],[1510,-208],[1513,-234],[1516,-253],[1520,-269],[1526,-275],[1536,-272]]);
    return {zoom:diameter/560, message:messageY*560/diameter, offset:(baseline-540)*560/diameter,
      light:1-0.58*smooth(f,1518,1536), phase:(f-1504)*0.135};
  }
  function watch(c, f, trip) {
    const {zoom, offset, message, light, phase} = watchPose(f);
    c.save(); c.scale(zoom,zoom);
    const face = panel(c,0,0,560,560,280,'#000e0d');
    c.lineWidth = 3; c.strokeStyle = '#193e38'; c.stroke(face); c.clip(face);
    inside(c,face,stops(c.createLinearGradient(0,-280,0,280),['#1a565600','#6bbab968','#6ad2c6']),54,light*0.52);
    pool(c,0,292,324,139,'#67c6bb',0.41*light);
    diamonds(c,0,0,604,610,6,phase,'#94dfd8', (x,y) =>
      clamp(1-Math.abs(Math.hypot(x,y)-274)/45)*clamp(0.76+y/490)*light*0.72);
    c.save(); c.translate(-2,message); c.letterSpacing = '1.3px';
    panel(c,-10,71,488,230,60,'#0e2c26');
    label(c,'Kim',-188,-72,31,'#ebfffa','left');
    ['Awesome. I called','and made us a','reservation. I’ll see','you then!'].forEach((s,i) =>
      label(c,s,-216,i*46,39,'#ddf6f1','left'));
    c.restore();
    c.save(); c.translate(0,offset);
    c.letterSpacing = '0.8px';
    const toast = panel(c,0,0,507,185,58,'#011210');
    inside(c,toast,stops(c.createLinearGradient(0,-82,0,103),['#60989499','#4f8e8666','#8fd6d4']),36,0.69);
    pool(c,-6,92,263,18,'#68d3bf',0.46);
    c.save(); c.clip(toast); c.globalAlpha *= 0.55;
    diamonds(c,0,86,561,100,12,phase,'#dcfff8',(x,y) => {
      const crest = Math.cos(x/46+phase)*6 + 84;
      return clamp(1-Math.abs(y-crest)/32)*(0.64+0.38*Math.cos(x/25-phase));
    });
    c.restore();
    c.beginPath(); spark(c,-184,0,23); c.fillStyle = '#b3ebdf'; c.fill();
    label(c,trip?.flight ? 'Flight added' : 'Add flight to',-133,-46,40,'#f2fffd','left');
    label(c,'Fairbanks (FAI)',-133,-2,40,'#f2fffd','left');
    label(c,'Sun 11:30AM',-133,50,33,'#d3e9e4','left');
    for (const x of [-121,0,121]) panel(c,x,192,110,110,55,'#1c5048a6');
    MaterialGlyphs.draw(c,'sentiment_satisfied',-121,192,52,'#48938c'); microphone(c,0,192,40,'#48938c');
    MaterialGlyphs.draw(c,'keyboard',121,192,55,'#48938c'); c.restore();
    pool(c,-105,284,313,112,'#4ebea9',0.39*light);
    panel(c,269,0,12,128,6,'#57857e99');
    panel(c,269,1-offset*0.08,12,33,6,'#d4ece9'); c.restore();
  }

  // Radius and orientation are independent. Angles track the four corners
  // without wrapping at the cut or the change from a square to four lobes.
  function planPose(f) {
    const small = f >= 1602;
    // The source cuts away at 57%. This final turn and acknowledgement
    // belong to the interactive example, never to a real progress meter.
    const finish = smooth(f, 1762, 1796);
    const spin = smooth(f, 1667, 1788) * tau * 1.45;
    const radius = sample(f, [[1537,162],[1540,155],[1543,152],[1545,162],[1552,168],
      [1560,163],[1572,157],[1584,152],[1595,149],[1597,143],[1599,132],[1601,126],
      [1602,94],[1603,92],[1607,97],[1614,96],[1626,94],[1667,88]]);
    const angle = sample(f, [[1543,-224],[1544,-121],[1546,5],[1548,130],[1551,170],
      [1560,117],[1566,135],[1578,150],[1595,180],[1596,188],[1597,219],[1599,332],
      [1600,458],[1601,509],[1603,678],[1606,858],[1609,1007],[1614,1057],[1622,1013],
      [1635,1041],[1667,1080]]) * Math.PI / 180 + spin;
    const four = sample(f, [[1543,0],[1544,6],[1546,12],[1551,16.6],[1560,13.4],
      [1577,15.2],[1595,15],[1598,8.8],[1602,2.32],[1605,9.5],[1609,13.5],[1614,12.3],
      [1623,14.6],[1667,13.3]]) * (1-finish);
    const oval = sample(f, [[1548,0],[1553,3.2],[1574,0],[1595,0],[1599,7.8],[1601,10.1],[1607,1.7],[1612,0]]);
    const petals = sample(f,[[1537,7.5],[1543,6.7],[1545,2.8],[1549,0]]);
    const percent = Math.floor(sample(f,[[1537,14],[1549,17.5],[1560,20.5],[1580,25.8],[1601,31.5],[1602,43.4],[1614,46.6],[1667,57.6],[1762,90],[1796,100]]));
    return {angle, radius, four, petals, oval, percent, small, spin, finish};
  }
  function plan(c, f) {
    const {angle, radius, four, petals, oval, small, spin, finish} = planPose(f);
    const phase = (f-1537)*0.092;
    const flower = sample(f,[[1537,-64],[1542,-31],[1543,51],[1544,338],[1545,498],[1546,650],[1548,950]])*Math.PI/180;
    const radiusAt = a => radius + petals*Math.cos(10*a-flower) + oval*Math.cos(2*a-angle/2+Math.PI*(small?1:0))
      + four*(Math.cos(4*a-angle)+(small?-0.135:0.102)*Math.cos(8*a-2*angle));
    const path = new Path2D();
    for (let i=0;i<240;i++) {
      const a = i*tau/240, r = radiusAt(a);
      path.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    path.closePath();
    c.save();
    // The secondary light lags the rotating shape. Displace the lattice with
    // a curl, retaining a dark gap on the opposite edge.
    const wake = sample(f,[[1537,-54],[1546,-25],[1556,-16],[1563,-36],[1573,-65],
      [1581,-46],[1594,-18],[1602,71],[1612,125],[1635,181],[1656,145],[1667,155]])*Math.PI/180 + spin*0.75;
    const edgeLight = sample(f,[[1537,-99],[1556,-93],[1570,-62],[1583,-43],[1598,-20],
      [1603,90],[1618,123],[1640,156],[1667,183]])*Math.PI/180 + spin*0.75;
    const ex = Math.cos(edgeLight), ey = Math.sin(edgeLight);
    const dx = Math.cos(wake), dy = Math.sin(wake);
    pool(c,dx*radius,dy*radius,0.56*radius,0.5*radius,'#63fff0',0.14);
    c.save(); blur(c,5);
    c.lineWidth = 9; c.strokeStyle = '#09dcc24d'; c.stroke(path); c.restore();
    const g = stops(c.createRadialGradient(0,0,0,0,0,radius*1.14),['#1ff4d3','#1ce8c8','#17dabb','#0bb79d']);
    c.save(); blur(c,1.65); c.fillStyle = g; c.fill(path); c.restore();
    const rim = stops(c.createLinearGradient(-ex*radius,-ey*radius,ex*radius,ey*radius),['#52dcca00','#37fff183','#7afff2']);
    inside(c,path,rim,11,0.96);
    c.save(); c.clip(path);
    pool(c,dx*radius*0.73,dy*radius*0.73,radius*0.78,radius*0.7,'#7bffee',0.42);
    c.restore();
    c.save(); c.globalAlpha *= 1-finish;
    const extent = radius*2.74;
    diamonds(c,0,0,extent,extent,radius*0.036,phase,'#aafff4',(x,y) => {
      const a = Math.atan2(y,x);
      const trail = Math.sin(a*5 - 2.6*phase)*0.056;
      const d = Math.abs((Math.hypot(x,y)-radiusAt(a))/radius-trail);
      const energy = Math.max(0,Math.cos(a-wake))**6+0.40*Math.max(0,Math.cos(a-wake-2.7))**12;
      return clamp(1-d/0.235)*energy*0.88;
    });
    c.restore();
    if (finish > 0) {
      c.globalAlpha *= finish;
      line(c,[[-39,0],[-11,28],[42,-29]],14,'#073d34');
    }
    c.restore();
  }

  return {supplies, generating, plan, planPose, watch, watchPose, task, taskPose, micPose, dock, dockPose, pulse, pulsePose, focus, packing, packingPose, clock, clockPose, create, createPose, phone, phonePose, generationPose};
})();
