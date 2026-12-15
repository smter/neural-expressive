'use strict';

// Each stem has a separate deterministic stereo loop. Envelopes wrap across the loop boundary.
const synth = (() => {
  const tau = 2 * Math.PI,
    sr = 24000,
    durations = {
      lake: 17,
      wind: 21,
      bell: 31,
      sea: 26,
      rain: 13,
      thunder: 29,
      fire: 15,
      bird: 23,
      insect: 18,
      brook: 14,
      piano: 32,
      train: 16,
      noise: 11,
      leaf: 19,
      pad: 28,
    };
  let ctx, master, meter, limiter;
  const cache = new Map(),
    voices = new Map();
  function make(key) {
    if (cache.has(key)) return cache.get(key);
    const seconds = durations[key],
      n = seconds * sr,
      out = ctx.createBuffer(2, n, sr);
    let seed = (seconds * 7123 + key.charCodeAt(0) * 73) % 2147483647;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647,
      range = (a, b) => a + (b - a) * rnd(),
      { sin, cos, exp, sqrt, abs, min, max } = Math;
    const L = out.getChannelData(0),
      R = out.getChannelData(1);
    const noise = (cut1, cut2, volume, shape) => {
      const a = 1 - exp((-tau * cut1) / sr),
        b = 1 - exp((-tau * cut2) / sr),
        fade = 2400;
      for (const channel of [L, R]) {
        let low = 0,
          high = 0;
        const offset = range(-0.2, 0.2);
        for (let i = -2000; i < n + fade; i++) {
          let w = rnd() * 2 - 1;
          low += a * (w - low);
          high += b * (w - high);
          if (i < 0) continue;
          const j = i % n,
            phase = (tau * j) / n,
            vol = volume * (shape ? shape(phase, offset) : 1);
          let sample = (high - low) * vol;
          if (i < fade) sample *= sin((i / fade) * Math.PI * 0.5);
          if (i >= n) sample *= cos((j / fade) * Math.PI * 0.5);
          channel[j] += sample;
        }
      }
    };
    function note(start, len, amp, freq, to = freq, pan = rnd(), decay = 5, attack = 0.009, shake = 0) {
      const st = Math.round(start * sr) % n,
        count = Math.round(sr * len),
        att = 1 / (sr * attack),
        mult = exp(-decay / count),
        gl = sqrt(1 - pan) * amp,
        gr = sqrt(pan) * amp;
      let a = 0,
        e = 1;
      for (let i = 0; i < count; i++) {
        const p = i / count;
        a += (tau * (freq + (to - freq) * p + shake * sin(i * 0.006))) / sr;
        const value = sin(a) * min(1, i * att, (1 - p) * 9) * e;
        e *= mult;
        let j = (st + i) % n;
        L[j] += value * gl;
        R[j] += value * gr;
      }
    }
    function hit(start, len, amp, cut, attack = 0.002, decay = 6) {
      const st = Math.round(start * sr),
        count = Math.round(len * sr),
        a = 1 - exp((-tau * cut) / sr),
        pan = range(0.05, 0.95),
        mult = exp(-decay / count);
      let z = 0,
        e = amp;
      for (let i = 0; i < count; i++) {
        const j = (st + i) % n;
        z += a * (rnd() * 2 - 1 - z);
        const v = z * min(1, i / (sr * attack), 9 * (1 - i / count)) * e;
        e *= mult;
        L[j] += v * (1 - pan);
        R[j] += v * pan;
      }
    }
    switch (key) {
      case 'lake':
      case 'brook': {
        const river = key === 'brook';
        noise(85, river ? 1850 : 650, 0.96, (x, o) => 0.78 + 0.18 * sin(6 * x + o) + 0.1 * sin(13 * x));
        noise(420, 3650, river ? 0.25 : 0.08, (x, o) => 0.6 + 0.18 * sin(9 * x) + 0.19 * cos(16 * x + o));
        for (let i = 0; i < (river ? 2000 : 610); i++) {
          let t = rnd() * seconds,
            p = range(190, river ? 1740 : 940),
            v = range(0.023, 0.135) * (0.8 + 0.38 * sin(t * 1.9));
          note(t, range(0.018, 0.091), v, p, p * range(1.15, 1.62), rnd(), 6, 0.0017);
          hit(t, 0.081, v * 3.3, 2100);
        }
        for (let i = 0; i < 67; i++)
          hit(rnd() * seconds, range(0.4, 1.8), range(0.3, 1.2), range(330, 1450), 0.133);
        break;
      }
      case 'wind':
      case 'leaf': {
        const leaves = key === 'leaf';
        noise(52, leaves ? 580 : 265, 1, (x, o) => 0.66 + 0.28 * sin(x * 3 + o) + 0.09 * cos(5 * x + o));
        noise(
          340,
          leaves ? 6100 : 1580,
          leaves ? 0.33 : 0.083,
          (x, o) => 0.56 + 0.25 * cos(x * 4 + o) + 0.09 * sin(15 * x)
        );
        if (leaves)
          for (let i = 0; i < 1200; i++)
            hit(rnd() * seconds, range(0.04, 0.35), range(0.036, 0.23), 5200, 0.023);
        break;
      }
      case 'sea': {
        const surge = (x, o) => 0.17 + 0.83 * (0.5 + 0.5 * sin(x * 4 + sin(2 * x) * 0.36 + o)) ** 2;
        noise(38, 285, 1.36, (x, o) => 0.3 + surge(x + 0.16, o));
        noise(215, 1600, 0.42, surge);
        noise(800, 4450, 0.166, (x, o) => surge(x - 0.13, o));
        for (let i = 0; i < 460; i++) {
          const t = rnd() * seconds;
          hit(t, range(0.03, 0.46), 0.11 * surge((t * tau) / seconds, 0), 2700, 0.015);
        }
        break;
      }
      case 'noise':
        noise(30, 7500, 0.72);
        break;
      case 'rain': {
        noise(47, 630, 0.9);
        noise(660, 5550, 0.28);
        for (let i = 0; i < 2900; i++) {
          const t = rnd() * seconds;
          hit(t, range(0.015, 0.118), range(0.16, 1.04), range(1150, 6950), 0.001);
          if (i % 13 === 0) {
            let p = range(430, 2090);
            note(t, 0.043, 0.085, p, p * 0.91, rnd(), 5, 0.001);
          }
        }
        break;
      }
      case 'thunder': {
        noise(24, 108, 0.17);
        for (let t of [0.23, 11.6, 19.5]) {
          for (let j = 0; j < 19; j++)
            hit(t + randSq() * 3.8, range(2, 7), range(0.6, 1.9), range(46, 124), 0.24);
          hit(t + 0.1, 2, 0.46, 330, 0.035);
        }
        break;
      }
      case 'fire': {
        noise(47, 260, 0.95, (x, o) => 0.65 + 0.1 * sin(x * 8 + o) + 0.17 * cos(x * 5));
        noise(670, 2500, 0.08);
        for (let i = 0; i < 470; i++) {
          const t = rnd() * seconds,
            v = randSq();
          hit(t, range(0.008, 0.099), 0.12 + 0.8 * v, range(700, 6900), 0.0004);
          hit(t + 0.001, 0.15, 0.41 * v, 170, 0.0008);
        }
        break;
      }
      case 'insect': {
        noise(1100, 3600, 0.059);
        for (let k = 0; k < 2; k++)
          for (let t = k * 0.24; t < seconds; t += range(0.27, 0.82)) {
            let p = (k ? 3830 : 2910) + range(-25, 20),
              v = range(0.045, 0.145);
            for (let j = 0; j < 5; j++) note(t + j * 0.041, 0.034, v, p, p + 68, k ? 0.8 : 0.25, 1, 0.01, 24);
          }
        break;
      }
      case 'bird': {
        noise(300, 1450, 0.052);
        for (let t of [0.4, 3.4, 6.4, 9.3, 10.8, 14.1, 17.8, 21.1]) {
          const p = range(1350, 2750),
            pan = rnd();
          for (let j = 0; j < range(2, 5); j++) {
            let dt = range(0.085, 0.24),
              end = p * range(0.72, 1.39);
            note(t, dt, 0.29, p, end, pan, 1.45, 0.026, 32);
            note(t + 0.028, dt, 0.035, p * 1.98, end * 1.98, 1 - pan, 2, 0.035);
            t += dt + range(0.034, 0.1);
          }
        }
        break;
      }
      case 'train':
        noise(36, 238, 0.86);
        noise(830, 2750, 0.076);
        for (let i = 0; i < 24; i++) {
          const t = (i * seconds) / 24;
          for (let dt of [0, 0.126]) {
            hit(t + dt, 0.21, 1.16, 408);
            note(t + dt, 0.19, 0.23, 130, 49, 0.66, 6, 0.004);
            hit(t + dt, 0.16, 0.17, 1640);
          }
        }
        break;
      case 'pad': {
        const chords = [
          [146.83, 220, 329.63],
          [130.81, 196, 293.66],
          [110, 164.81, 246.94],
          [98, 146.83, 220],
        ];
        chords.forEach((chord, i) =>
          chord.forEach((p) => {
            for (let v of [-0.23, 0.28]) note(i * 7, 12, 0.32, p + v, p + v, v + 0.5, 1.6, 4);
          })
        );
        break;
      }
      case 'bell':
      case 'piano': {
        const bell = key === 'bell';
        const pattern = bell
          ? [
              [0.4, 659],
              [1.16, 987.76],
              [4.8, 880],
              [6.7, 587.33],
              [10.6, 440],
              [11.02, 659],
              [15.9, 740],
              [18.3, 587.33],
              [19.6, 440],
              [22.4, 493.88],
              [25.9, 587.33],
              [26.31, 880],
              [27.25, 659],
            ]
          : [
              [0, 146.83],
              [0.26, 293.66],
              [1.2, 369.99],
              [2.1, 440],
              [4.66, 659],
              [6.22, 587.33],
              [8, 110],
              [8.4, 220],
              [10, 329.63],
              [12.3, 493.88],
              [14, 440],
              [16, 98],
              [16.4, 146.83],
              [17.4, 293.66],
              [19.3, 369.99],
              [21, 440],
              [23, 293.66],
              [24, 110],
              [24.3, 220],
              [25, 329.63],
              [26.7, 440],
              [29, 329.63],
            ];
        for (let [t, p] of pattern) {
          const pan = range(0.2, 0.8),
            vol = range(0.32, 0.67);
          for (let [harm, amp, len] of bell
            ? [
                [1, 0.8, 6],
                [1.003, 0.32, 5.1],
                [2.71, 0.07, 2],
                [4.13, 0.021, 1.1],
              ]
            : [
                [1, 1, 6],
                [2, 0.34, 4],
                [3, 0.13, 2],
                [4.002, 0.056, 1.5],
                [1.002, 0.39, 5],
              ]) {
            note(t, len, amp * vol, p * harm, p * harm, pan, 5.7, bell ? 0.024 : 0.008);
          }
          note(t + 0.107, 6, vol * 0.26, p, p, 1 - pan, 4, 0.19);
          note(t + 0.316, 5, vol * 0.13, p, p, 0.5, 4, 0.31);
        }
        break;
      }
    }
    function randSq() {
      const r = rnd();
      return r * r;
    }
    let peak = 0.0001,
      square = 0;
    for (let i = 0; i < n; i++) {
      peak = max(peak, abs(L[i]), abs(R[i]));
      square += L[i] ** 2 + R[i] ** 2;
    }
    const soft = ['bell', 'insect', 'bird', 'piano', 'pad', 'noise'].includes(key);
    const factor = min(0.52 / peak, (soft ? 0.051 : 0.086) / sqrt(square / (2 * n)));
    for (let i = 0; i < n; i++) {
      L[i] *= factor;
      R[i] *= factor;
    }
    cache.set(key, out);
    if (cache.size > 7) cache.delete(cache.keys().next().value);
    return out;
  }
  function init() {
    if (ctx && ctx.state !== 'closed') return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -13;
    limiter.knee.value = 9;
    limiter.ratio.value = 5;
    limiter.attack.value = 0.006;
    limiter.release.value = 0.27;
    meter = ctx.createAnalyser();
    meter.fftSize = 1024;
    meter.smoothingTimeConstant = 0.78;
    master.connect(limiter).connect(meter).connect(ctx.destination);
  }
  const volume = (part) => (part.muted ? 0 : part.level / 100);
  function mix(parts) {
    if (!ctx) return;
    const fresh = parts.filter((p) => !voices.has(p.id));
    fresh.forEach((p) => make(p.id));
    const t = ctx.currentTime;
    for (const [id, voice] of voices) {
      if (!parts.some((p) => p.id === id)) {
        voice.gain.gain.setTargetAtTime(0, t, 0.05);
        voice.src.stop(t + 0.34);
        voices.delete(id);
      }
    }
    parts.forEach((p) => {
      if (!voices.has(p.id)) {
        let src = ctx.createBufferSource(),
          gain = ctx.createGain();
        src.loop = true;
        src.buffer = make(p.id);
        gain.gain.value = 0;
        src.connect(gain).connect(master);
        src.start();
        voices.set(p.id, { src, gain });
      }
      adjust(p);
    });
  }
  function adjust(p) {
    const v = voices.get(p.id);
    if (v) v.gain.gain.setTargetAtTime(volume(p), ctx.currentTime, 0.032);
  }
  function schedule(until, opening = false) {
    if (!ctx) return;
    const t = ctx.currentTime,
      g = master.gain;
    const end = until || Infinity,
      vol = 0.87 * Energy.clamp((end - t) / 8);
    const from = opening ? 0 : g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    g.linearRampToValueAtTime(vol, Math.min(t + 0.24, end));
    if (until) {
      if (until - 8 > t + 0.24) g.setValueAtTime(vol, until - 8);
      g.linearRampToValueAtTime(0, Math.max(t + 0.24, until));
    }
  }
  function quiet() {
    if (!ctx) return;
    const t = ctx.currentTime,
      g = master.gain;
    const from = g.value;
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    g.linearRampToValueAtTime(0, t + 0.045);
  }
  return {
    init,
    mix,
    adjust,
    schedule,
    quiet,
    get ctx() {
      return ctx;
    },
    get meter() {
      return meter;
    },
  };
})();
