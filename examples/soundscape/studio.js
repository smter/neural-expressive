'use strict';

const $ = (id) => document.getElementById(id),
  icon = (id, type = 'ic') => `<svg class="${type}" aria-hidden="true"><use href="#${id}"/></svg>`,
  now = () => performance.now();
const tracks = {
  lake: [
    '湖水',
    '#448aff',
    '#8ad6ff',
    'M2 6q2.5 2.8 5 0t5 0 5 0 5 0M2 12q2.5 2.8 5 0t5 0 5 0 5 0M2 18q2.5 2.8 5 0t5 0 5 0 5 0',
  ],
  wind: [
    '松风',
    '#30c8a5',
    '#83f3db',
    'M2 8h10a3.1 3.1 0 1 0-3-4M3.5 12h15A3 3 0 1 0 16 7.5M2 16h11a3 3 0 1 1-2.9 4',
  ],
  bell: ['风铃', '#9865ff', '#e6b3fc', 'M12 1v3M4 12a8 8 0 0 1 16 0Z M7 15v3m5-3v6m5-6v3'],
  sea: [
    '海浪',
    '#4974fc',
    '#92e4ff',
    'M2 16C5 11 9 2 16 4q5 .5 5 6c-3-4-8-2-7 2q1 4 8 3M2 19q2.5 2.2 5 0t5 0 5 0 5 0',
  ],
  rain: [
    '细雨',
    '#4d96ff',
    '#9feaff',
    'M5 13a4.6 4.6 0 0 1 .8-9 6.8 6.8 0 0 1 12 2 4 4 0 0 1 1 7M9.4 12l-2 5M14 12l-3 9m6.6-5.5-1.8 5.3',
  ],
  thunder: ['雷声', '#ff9b5d', '#fdec95', 'M13.8 1 4 14h7l-1 9 10-13h-7Z'],
  fire: [
    '炉火',
    '#ff734e',
    '#ffcf70',
    'M11 2c5 5-1 8 6 10 1-1 1-3 1-4 9 17-20 19-11 1 0 3 1 4 2 4-1-6 3-6 2-11Z M12 15c-3 3-2 6 0 6s4-3 0-6',
  ],
  bird: [
    '鸟鸣',
    '#f29f6a',
    '#ffdc8c',
    'M3 17c8-6 6-16 13-14q3 1 3 4l3 2-3 1q-1 10-11 9l-6 2 1-4Zm3 0 6-5m3-5v.2',
  ],
  insect: [
    '虫鸣',
    '#93aa4e',
    '#c1f089',
    'M8 12c0-6 8-6 8 0v4a4 4 0 0 1-8 0Zm1-4L7 4m8 4 2-4M3 8l3 5m15-5-3 5M3 20l3-4m15 4-3-4M12 11v8',
  ],
  brook: ['溪流', '#1cbdcb', '#96edfc', 'M12 2C6 10 5 12 5 15a7 7 0 0 0 14 0c0-3-1-5-7-13Zm-3 13q0 2 2 3'],
  piano: [
    '钢琴',
    '#bf84ff',
    '#ffbfeb',
    'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2ZM9 4v16M15 4v16M8 4v8h2V4M14 4v8h2V4',
  ],
  train: [
    '列车',
    '#7979ff',
    '#c6c0ff',
    'M4 7q0-5 8-5t8 5v8q0 3-3 3H7q-3 0-3-3ZM4 11h16M8 18l-3 4m11-4 3 4M8 14v.5m8-.5v.5',
  ],
  noise: ['白噪', '#7599bd', '#daecff', 'M3 10v4m4-8v12m5-16v20m5-14v8m4-6v4'],
  leaf: ['树叶', '#43ce91', '#b7f68a', 'M7 18c-8-5-1-13 14-15-1 12-6 22-14 15Zm-4 4L15 10'],
  pad: [
    '和弦',
    '#b06cff',
    '#e2bdff',
    'M8 17V6l12-3v12M8 9l12-3M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0m12-2a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  ],
};
for (let [id, [name, a, b, d]] of Object.entries(tracks)) {
  $('defs').insertAdjacentHTML(
    'beforeend',
    `<linearGradient id="t-${id}" x1=".15" y1="1" x2=".78" y2="0"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><symbol id="i-${id}" viewBox="0 0 24 24"><path stroke="url(#t-${id})" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round" fill="${['bell', 'thunder', 'bird', 'leaf', 'fire'].includes(id) ? `url(#t-${id})` : 'none'}" d="${d}"/>${id === 'bird' ? '<circle cx="15.4" cy="7.1" r="1.3" fill="#463138"/>' : ''}${id === 'bell' ? '<path d="M8 9q1-3 3-3" stroke="#fff" stroke-linecap="round" stroke-width="1.6" opacity=".77"/>' : ''}</symbol>`
  );
}
function tint(id) {
  return `--tone:${tracks[id][1]};--tip:${tracks[id][2]};--shade:${tracks[id][1]}40;`;
}
const sym = (id) => icon('i-' + id, 'symbol');
const state = {
  list: defaults(),
  current: 's0',
  active: false,
  starting: false,
  audioToken: 0,
  sleep: 0,
  deadline: 0,
  panel: '',
  returnTo: null,
  job: 0,
  ticket: 0,
  storage: true,
  draft: '',
  viewTab: 'liked',
  inView: true,
  small: matchMedia('(prefers-reduced-motion: reduce)'),
};
const STORE = 'shengyu.studio.v1',
  scene = () => state.list.find((s) => s.id === state.current);
function load() {
  try {
    const source = JSON.parse(localStorage.getItem(STORE));
    if (!source) return;
    if (
      !Array.isArray(source.list) ||
      source.list.length < 6 ||
      !source.list.every(
        (s) =>
          typeof s.title === 'string' &&
          s.title.length <= 36 &&
          /^s\d+$/.test(s.id) &&
          Number.isInteger(s.pic) &&
          pictures[s.pic] &&
          s.parts.length > 0 &&
          s.parts.length <= 4 &&
          s.parts.every(
            (p) => Object.hasOwn(tracks, p.id) && Number.isInteger(p.level) && p.level >= 0 && p.level <= 100
          )
      )
    )
      return;
    state.list = source.list;
    state.current = source.list.some((s) => s.id === source.current) ? source.current : source.list[0].id;
    state.draft = String(source.draft || '').slice(0, 36);
  } catch {
    state.storage = false;
  }
}
function save() {
  try {
    localStorage.setItem(
      STORE,
      JSON.stringify({ list: state.list, current: state.current, draft: state.draft })
    );
    state.storage = true;
  } catch {
    state.storage = false;
  }
}
let messageTimeout;
function tell(text, ms = 2200) {
  if (['library', 'timer', 'tracks'].includes(state.panel) && text) {
    $('live').textContent = text;
    return;
  }
  clearTimeout(messageTimeout);
  $('toast').textContent = text;
  $('toast').hidden = !text;
  if (text) messageTimeout = setTimeout(() => ($('toast').hidden = true), ms);
}
function feedback(node, frames, ms = 300) {
  if (!state.small.matches && node.animate)
    node.animate(frames, { duration: ms, easing: 'cubic-bezier(.19,.74,.26,1)' });
}
function pressed(node, on) {
  node.setAttribute('aria-pressed', String(on));
}
function nameButton(node, text) {
  node.setAttribute('aria-label', text);
  node.title = text;
}
function resultGlow() {
  feedback(
    $('art'),
    [
      { opacity: 0.57, filter: 'brightness(1.44) saturate(.65)' },
      { opacity: 1, filter: 'brightness(1) saturate(1)' },
    ],
    620
  );
  feedback(
    $('title'),
    [
      { opacity: 0.2, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'none' },
    ],
    440
  );
}
function playbackIssue(text = '') {
  $('playIssue').textContent = text;
  if (text) {
    $('play').setAttribute('aria-describedby', 'playIssue');
    nameButton($('play'), '重新播放');
  } else {
    $('play').removeAttribute('aria-describedby');
    if (!state.active && !state.starting) nameButton($('play'), '播放');
  }
}
function changeScene(id, origin = 'skip') {
  if (!state.list.some((s) => s.id === id)) return;
  state.current = id;
  scene().used = Date.now();
  save();
  render();
  resultGlow();
  playbackIssue();
  tell('');
  const created = origin === 'create';
  if (state.active) {
    try {
      synth.mix(scene().parts);
    } catch {
      pause();
      playbackIssue((created ? '声景已创建' : '声景已载入') + '，播放失败。点播放重试');
      return;
    }
  }
  if (created) tell(state.active ? '已切换到新声景' : '已创建声景，点击播放即可聆听');
  else if (origin === 'library' && !state.active) tell('已载入声景，点击播放即可聆听');
}
function render() {
  const s = scene();
  $('title').textContent = s.title;
  $('title').title = s.title;
  $('title').className = s.title.length > 20 ? 'verylong' : s.title.length > 8 ? 'long' : '';
  if ($('art').getAttribute('src') !== pictures[s.pic]) $('art').src = pictures[s.pic];
  $('haze').style.filter = `hue-rotate(${[0, 158, -40, 140, -66, 68][s.pic]}deg)`;
  likeIcon();
  renderParts();
}
function likeIcon() {
  const on = scene().liked;
  pressed($('like'), on);
  nameButton($('like'), on ? '取消收藏' : '收藏声景');
}
function like(s) {
  s.liked = !s.liked;
  s.marked = Date.now();
  save();
  likeIcon();
  tell(
    !state.storage ? '存储不可用，变更仅保留在本页' : s.liked ? '已收藏，后续调整会自动保存' : '已取消收藏'
  );
  feedback(
    $('like').firstElementChild,
    [{ transform: 'scale(.8)' }, { transform: 'scale(1.23)' }, { transform: 'scale(1)' }],
    380
  );
}
function renderParts() {
  const parent = $('layers');
  parent.replaceChildren();
  for (const p of scene().parts) {
    const name = tracks[p.id][0],
      row = document.createElement('div');
    row.className = 'layer';
    row.style.cssText = tint(p.id);
    row.innerHTML = `<button>${sym(p.id)}${name}</button><input type="range" min="0" max="100" value="${p.level}" aria-label="${name}音量"><output aria-hidden="true"></output>`;
    const [button, input, output] = row.children;
    parent.append(row);
    function update() {
      pressed(button, p.muted || !p.level);
      nameButton(button, (p.muted || !p.level ? '恢复' : '静音') + name);
      const value = p.muted ? 0 : p.level;
      output.textContent = value + '%';
      input.style.setProperty('--x', value + '%');
      input.value = value;
      input.setAttribute('aria-valuetext', p.muted ? '已静音' : value + '%');
    }
    update();
    input.oninput = () => {
      p.level = +input.value;
      p.muted = false;
      update();
      synth.adjust(p);
      save();
    };
    button.onclick = () => {
      if (p.level === 0) {
        p.level = 42;
        p.muted = false;
      } else p.muted = !p.muted;
      update();
      synth.adjust(p);
      save();
    };
  }
}
$('like').onclick = () => like(scene());
function skip(step) {
  const n = state.list.length,
    index = state.list.indexOf(scene());
  changeScene(state.list[(index + step + n) % n].id);
}
$('prev').onclick = () => skip(-1);
$('next').onclick = () => skip(1);

// The wide field and the small fold behind the prompt share visible time.
function surface(id, ratio = 2) {
  const el = $(id),
    c = el.getContext('2d');
  if (!c) return null;
  const w = el.clientWidth,
    h = el.clientHeight;
  if (w <= 0 || h <= 0) return null;
  const dpr = Math.max(1.25, Math.min(devicePixelRatio || 1, ratio));
  if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) {
    el.width = Math.round(w * dpr);
    el.height = Math.round(h * dpr);
  }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, w, h);
  return { c, w, h };
}
const paintLandscape = AmbientField.create();
let driftSeconds = 0,
  driftStamp = null,
  canDrift = false;
function landscape() {
  const field = surface('field', 1.55);
  canDrift = !!field && typeof Path2D !== 'undefined';
  if (canDrift) paintLandscape(field.c, field.w, field.h, driftSeconds);
}
function paintFabric(pose) {
  if (state.panel !== 'ideas' || typeof Path2D === 'undefined') return;
  const layer = surface('fabric');
  if (layer) Energy.field(layer.c, layer.w, layer.h, pose.phase + driftSeconds * 0.26, pose.hue, 10);
}
const prompts = PromptMotion.create();
prompts.cue('hold', 0);
let raf = 0,
  rimStart = now(),
  rimEnd = rimStart + 1270,
  lastDraw = -100,
  pausedAt = null;
function light(kind) {
  const t = now();
  prompts.cue(kind, t, $('wish').value.length * 1.72);
  rimStart = t;
  rimEnd = t + { focus: 1120, edit: 575, send: 1150, hold: 0 }[kind];
  redraw();
}
function paintInput(t) {
  const red = state.small.matches;
  let pose = prompts.sample(t, red);
  const edge = surface('glow');
  if (edge) {
    let { c, w, h } = edge;
    if (typeof Path2D !== 'undefined' && c.createConicGradient && Path2D.prototype.roundRect) {
      if (pose.outgoing) {
        let { head, span, alpha } = pose.outgoing;
        Energy.ribbon(c, w / 2, h / 2, w - 62, h - 62, head, span, 0.59 * alpha);
      }
      if (pose.alpha) {
        let a = pose.alpha,
          head = pose.head,
          span = pose.span;
        if (!red && firstEntry) {
          let u = Energy.unit(t, rimStart, 1000);
          u = 1 - (1 - u) ** 3;
          head -= 0.42 * (1 - u);
          span *= 0.22 + 0.78 * u;
          a *= 0.42 + 0.58 * u;
        }
        Energy.ribbon(c, w / 2, h / 2, w - 62, h - 62, head, span, a * 0.79);
      }
    }
  }
  paintFabric(pose);
}
// During creation an edge spark comes to rest on the next sky's sun or moon.
let goal = 0,
  transfer = 0;
function receive(t) {
  const layer = surface('transfer');
  if (!layer || !state.job || state.small.matches) return;
  const { c, w, h } = layer,
    linear = Energy.unit(t - transfer, 90, 1125),
    u = linear * linear * (3 - 2 * linear);
  if (!u) return;
  const [sx, sy, r] = [
    [236, 219, 25],
    [276, 253, 34],
    [216, 220, 13],
    [309, 200, 17],
    [183, 211, 26],
    [161, 186, 20],
  ][goal];
  const scale = Math.max(w / 480, (h * 0.556) / 500),
    targetX = w * 0.5 + (sx - 240) * scale,
    targetY = h * 0.278 + (sy - 250) * scale;
  const progress = Energy.unit(u, 0.01, 0.92),
    size = Energy.sample(u, [
      [0, 2],
      [0.1, 13],
      [0.29, 36],
      [0.51, 46],
      [0.73, 35],
      [0.91, 19],
      [1, r * scale],
    ]);
  const x = Energy.mix(0.25 * w, targetX, progress) + Math.sin(progress * Math.PI) * w * 0.21;
  const y = Energy.mix(h * 0.89, targetY, progress) - Math.sin(progress * Math.PI) * h * 0.085;
  const glow = (x, y, r, tint, opacity) => {
    c.save();
    c.globalAlpha = opacity;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, tint);
    g.addColorStop(1, tint + '00');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.restore();
  };
  glow(targetX, targetY, w * 0.49, '#6fa8ff', 0.8 * Energy.unit(u, 0.66, 1));
  const fade = Energy.unit(u, 0, 0.07) * (1 - Energy.unit(u, 0.9, 1) * 0.72);
  c.save();
  c.globalAlpha = fade;
  c.translate(x, y);
  c.rotate(-1.5 + u * 2.9);
  const blob = (c, k) => {
    const round = 1 - Energy.unit(u, 0.59, 0.94),
      lobes = 1 - Energy.unit(u, 0.34, 0.62);
    for (let j = 0; j <= 136; j++) {
      const a = (j * Math.PI) / 68,
        R =
          k *
          size *
          (1 +
            round *
              (0.077 * lobes * Math.cos(10 * a) +
                (0.1 + 0.18 * (1 - lobes)) * Math.cos(4 * a) +
                0.033 * Math.cos(8 * a)));
      if (!j) c.moveTo(R, 0);
      else c.lineTo(Math.cos(a) * R, Math.sin(a) * R * (1 + 0.23 * Math.sin(u * Math.PI * 2)));
    }
    c.closePath();
  };
  const g = c.createLinearGradient(-size, -size, size, size);
  Energy.stops(g, ['#bcd9ff', '#86eeff', '#4283fb', '#b489ff']);
  c.fillStyle = g;
  c.beginPath();
  blob(c, 1.14);
  c.filter = `blur(${size * 0.57}px)`;
  c.fill();
  c.filter = 'none';
  c.beginPath();
  blob(c, 1);
  c.fill();
  c.lineWidth = 1.2;
  c.strokeStyle = '#eeffff95';
  c.stroke();
  c.beginPath();
  for (let j = 0; j < 88; j++) {
    const a = j * 2.39996 + 0.25 * u,
      d = size * (1.14 + (0.6 * ((j * 13) % 17)) / 17 + 0.16 * Math.sin(4 * a - 0.62));
    Energy.spark(c, d * Math.cos(a), d * Math.sin(a), (0.62 + (1.93 * (j % 5)) / 5) * Math.sin(u * Math.PI));
  }
  c.fillStyle = '#96dffc99';
  c.fill();
  c.restore();
}
let firstEntry = true;
const levels = new Float32Array(1024),
  waveHistory = new Float32Array(19);
let playStart = 0;
function meter(t) {
  const data = surface('wave');
  if (!data) return;
  let { w, h, c } = data,
    red = state.small.matches;
  let rms = 0;
  if (!red && synth.meter) {
    synth.meter.getFloatTimeDomainData(levels);
    for (let v of levels) rms += v * v;
    rms = Math.sqrt(rms / levels.length);
  }
  waveHistory.copyWithin(1, 0);
  waveHistory[0] = Energy.clamp(rms * 9);
  let p = red ? 1 : Energy.unit(t - playStart, 0, 650);
  c.fillStyle = Energy.stops(c.createLinearGradient(0, 0, w, h), ['#7cafff', '#84e3fa', '#d3a4ff']);
  for (let i = 0; i < 19; i++) {
    const env = Math.exp(-4.2 * ((i - 9 - 6 * (1 - p)) / 9) ** 2),
      r = red ? 0.4 : waveHistory[18 - i],
      energy = env * r;
    const size = 1.9 + energy * h * 0.94,
      x = ((i + 0.5) * w) / 19;
    c.beginPath();
    c.lineWidth = 2.13;
    c.lineCap = 'round';
    c.strokeStyle = c.fillStyle;
    c.moveTo(x, h / 2 - (size - 1.89) / 2);
    c.lineTo(x, h / 2 + (size - 1.89) / 2);
    c.stroke();
  }
  $('haze').style.opacity = red
    ? 0.11
    : String(0.105 + 0.1 * Math.sin((t - playStart) / 3200) + 0.3 * waveHistory[5]);
}
function redraw() {
  if (!document.hidden && state.inView && !raf) raf = requestAnimationFrame(tick);
}
function tick(t) {
  raf = 0;
  if (document.hidden || !state.inView) return;
  const reduced = state.small.matches;
  if (t - lastDraw > 32 || reduced) {
    if (!reduced && canDrift) {
      // A hidden tab or long stall must not fast-forward the folds on return.
      if (driftStamp !== null) driftSeconds += Math.min(80, Math.max(0, t - driftStamp)) * 0.001;
      driftStamp = t;
      landscape();
    }
    if (rimEnd >= lastDraw || reduced) paintInput(t);
    else if (state.panel === 'ideas') paintFabric(prompts.sample(t));
    if (state.job) receive(t);
    if (state.active && !state.panel) meter(t);
    lastDraw = t;
  }
  if (!reduced && (canDrift || state.job || lastDraw < rimEnd || (state.active && !state.panel))) redraw();
}
function refreshView() {
  driftStamp = null;
  if (document.hidden || !state.inView) return;
  landscape();
  paintInput(now());
  if (state.active) meter(now());
  redraw();
}
function visibility() {
  if (document.hidden || !state.inView) {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    driftStamp = null;
    if (!pausedAt) pausedAt = now();
  } else {
    if (pausedAt) {
      playStart += now() - pausedAt;
      pausedAt = null;
    }
    updateTimer();
    refreshView();
  }
}
document.addEventListener('visibilitychange', visibility);
if (window.IntersectionObserver)
  new IntersectionObserver((rows) => {
    state.inView = rows[0].isIntersecting;
    visibility();
  }).observe(document.querySelector('.screen'));
if (window.ResizeObserver) new ResizeObserver(refreshView).observe(document.querySelector('.stage'));
window.addEventListener('resize', refreshView);
state.small.addEventListener('change', refreshView);
// Audio and timer use the context's running time. The scheduled fade still works in a hidden tab.
let sleepTick = 0;
function remaining() {
  return state.deadline ? Math.max(0, state.deadline - synth.ctx.currentTime) : state.sleep;
}
function clock(seconds) {
  let s = Math.ceil(seconds);
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function updateTimer() {
  clearTimeout(sleepTick);
  let left = remaining();
  if (state.deadline && left <= 0.002) {
    state.sleep = state.deadline = 0;
    pause();
    tell('定时结束，声音已渐停');
    return;
  }
  const enabled = left > 0;
  pressed($('sleep'), enabled);
  nameButton($('sleep'), enabled ? '睡眠定时，剩余 ' + clock(left) : '睡眠定时');
  $('leftTime').textContent = enabled ? clock(left) : '';
  if ($('activeTime'))
    $('activeTime').textContent = enabled
      ? `${state.active ? '剩余' : '已暂停，还剩'} ${clock(left)}，最后 8 秒渐弱。`
      : '播放时开始倒计时，暂停时同步暂停。最后 8 秒声音会逐渐减弱。';
  if (state.deadline) sleepTick = setTimeout(updateTimer, Math.min(1000, Math.max(25, left * 1000)));
}
function audioUI() {
  const on = state.active || state.starting;
  pressed($('play'), on);
  nameButton($('play'), on ? '暂停' : '播放');
  $('play').innerHTML = icon(on ? 'pause' : 'triangle');
  if (on) {
    playStart = now();
    redraw();
  } else {
    surface('wave');
    $('haze').style.opacity = '0';
    waveHistory.fill(0);
  }
  updateTimer();
}
function pause() {
  state.active = state.starting = false;
  const token = ++state.audioToken;
  if (state.deadline) {
    state.sleep = remaining();
    state.deadline = 0;
  }
  synth.quiet();
  audioUI();
  setTimeout(() => {
    if (token === state.audioToken && synth.ctx?.state === 'running') synth.ctx.suspend().catch(() => {});
  }, 80);
}
async function start() {
  if (state.starting || state.active) return;
  if (scene().parts.every((p) => p.muted || p.level === 0)) {
    tell('请先打开一个声部或调高音量');
    return;
  }
  playbackIssue();
  tell('');
  const token = ++state.audioToken;
  state.starting = true;
  audioUI();
  try {
    synth.init();
    await synth.ctx.resume();
    if (token !== state.audioToken) return;
    synth.mix(scene().parts);
    state.active = true;
    state.starting = false;
    scene().used = Date.now();
    save();
    if (state.sleep) state.deadline = synth.ctx.currentTime + state.sleep;
    synth.schedule(state.deadline, true);
    audioUI();
  } catch (err) {
    if (token === state.audioToken) {
      pause();
      playbackIssue('无法播放，请检查音频设置后重试。');
    }
  }
}
$('play').onclick = () => (state.active || state.starting ? pause() : start());
window.addEventListener('pagehide', () => {
  if (state.active || state.starting) {
    pause();
    synth.ctx?.suspend().catch(() => {});
  }
});

// A single panel owns focus and dismissals, including in-flight requests.
const textInput = $('wish'),
  form = $('composer'),
  dialog = $('sheet');
function focusHere(node) {
  node?.focus({ preventScroll: true });
}
function alignPanel(node) {
  if (!node || !node.isConnected || (window.innerWidth > 800 && innerHeight > 655)) return;
  const pos = node.getBoundingClientRect(),
    port = window.visualViewport;
  const top = port?.offsetTop || 0,
    bottom = top + (port?.height || window.innerHeight);
  if (pos.bottom > bottom - 18) window.scrollBy(0, pos.bottom - bottom + 18);
  else if (pos.top < top + 10) window.scrollBy(0, pos.top - top - 10);
}
function closePanel(restore = true) {
  const focus = state.returnTo;
  state.panel = '';
  state.returnTo = null;
  dialog.hidden = $('shade').hidden = $('ideas').hidden = true;
  dialog.replaceChildren();
  $('app').inert = false;
  form.inert = false;
  $('tip').hidden = true;
  if (document.activeElement === textInput) textInput.blur();
  if (restore) {
    focusHere(focus);
    alignPanel(focus);
  }
  paintInput(now());
  redraw();
}
function baseSheet(name, text, trigger) {
  tell('');
  state.returnTo = trigger;
  state.panel = name;
  $('app').inert = true;
  form.inert = true;
  $('shade').hidden = dialog.hidden = false;
  dialog.innerHTML = `<div class="sheethead"><h2 id="sheetTitle">${text}</h2><button id="closeSheet" aria-label="关闭">${icon('cross')}</button></div><div id="sheetBody" class="body"></div>`;
  $('closeSheet').onclick = () => closePanel();
  focusHere($('closeSheet'));
  requestAnimationFrame(() => alignPanel(dialog));
  return $('sheetBody');
}
function dismiss() {
  if (state.job) cancelRequest();
  else if (state.panel === 'ideas') hideIdeas();
  else if (state.panel) closePanel();
}
$('shade').onclick = dismiss;
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  if (e.key === 'Escape' && state.panel) {
    e.preventDefault();
    dismiss();
    return;
  }
  if (e.key !== 'Tab' || !state.panel) return;
  const nodes = [...document.querySelectorAll('button:enabled,input:enabled')].filter(
    (n) => !n.closest('[inert]') && n.getClientRects().length && getComputedStyle(n).visibility !== 'hidden'
  );
  const a = nodes.at(0),
    b = nodes.at(-1);
  if (e.shiftKey && document.activeElement === a) {
    e.preventDefault();
    focusHere(b);
  } else if (!e.shiftKey && document.activeElement === b) {
    e.preventDefault();
    focusHere(a);
  }
});
$('manage').onclick = () => {
  const body = baseSheet('tracks', '编辑声部', $('manage')),
    selected = scene().parts.map((p) => p.id);
  body.innerHTML = `<p class="help" id="trackNote" role="status"></p><div class="tiles">${Object.keys(tracks)
    .map(
      (id) =>
        `<button class="tile" data-id="${id}" style="${tint(id)}">${sym(id)}${tracks[id][0]}${icon('check')}</button>`
    )
    .join('')}</div>`;
  dialog.insertAdjacentHTML(
    'beforeend',
    '<div class="bottom-actions"><button id="apply" class="primary">完成</button></div>'
  );
  function reflect() {
    $('trackNote').textContent = `已选 ${selected.length} / 4 · 点击添加或移除，至少保留一个声部。`;
    body.querySelectorAll('.tile').forEach((btn) => pressed(btn, selected.includes(btn.dataset.id)));
    $('apply').disabled = !selected.length;
  }
  for (let button of body.querySelectorAll('.tile'))
    button.onclick = () => {
      const id = button.dataset.id,
        i = selected.indexOf(id);
      if (i >= 0) selected.splice(i, 1);
      else if (selected.length >= 4) {
        $('trackNote').textContent = '已选满四个声部，请先移除一个。';
        return;
      } else selected.push(id);
      reflect();
      feedback(button.firstElementChild, [
        { transform: 'scale(.7)' },
        { transform: 'scale(1.1)' },
        { transform: 'scale(1)' },
      ]);
    };
  reflect();
  $('apply').onclick = () => {
    const s = scene();
    s.parts = selected.map((id) => s.parts.find((p) => p.id === id) || { id, level: 38, muted: false });
    save();
    renderParts();
    closePanel();
    if (state.active) {
      try {
        synth.mix(s.parts);
      } catch {
        pause();
        playbackIssue('声部已更新，播放失败。点播放重试');
      }
    }
  };
};
$('sleep').onclick = () => {
  const body = baseSheet('timer', '睡眠定时', $('sleep')),
    opts = [10, 15, 20, 30, 45, 60];
  const hasTimer = remaining() > 0;
  let minutes = hasTimer ? Math.ceil(remaining() / 60) : 30;
  body.innerHTML = `<p class="help" id="activeTime"></p><div class="tiles">${opts.map((m) => `<button class="time" data-minutes="${m}">${m} 分钟</button>`).join('')}</div><label class="custom">自定义<input type="number" min="1" max="180" step="1" inputmode="numeric" placeholder="1 – 180" id="custom" aria-label="自定义分钟">分钟</label>`;
  dialog.insertAdjacentHTML(
    'beforeend',
    `<div class="bottom-actions">${hasTimer ? '<button id="off" class="secondary">关闭定时</button>' : ''}<button id="setTimer" class="primary">${hasTimer ? '重新设定' : '设定定时'}</button></div>`
  );
  const buttons = body.querySelectorAll('.time'),
    custom = $('custom');
  function select(m, showCustom = false) {
    minutes = m;
    buttons.forEach((b) => pressed(b, !showCustom && +b.dataset.minutes === m));
    if (!showCustom) custom.value = '';
    $('setTimer').disabled = !(Number.isInteger(m) && m > 0 && m <= 180);
  }
  buttons.forEach((b) => (b.onclick = () => select(+b.dataset.minutes)));
  if (!opts.includes(minutes)) custom.value = minutes;
  select(minutes, !opts.includes(minutes));
  custom.oninput = () => select(custom.valueAsNumber, true);
  custom.onfocus = () => alignPanel(custom);
  custom.onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      $('setTimer').click();
    }
  };
  function set(m) {
    state.sleep = m * 60;
    state.deadline = state.active && m ? synth.ctx.currentTime + state.sleep : 0;
    if (state.active) synth.schedule(state.deadline);
    closePanel();
    updateTimer();
    tell(!m ? '已关闭定时' : state.active ? `将在 ${m} 分钟后停止播放` : `定时 ${m} 分钟，播放时开始计时`);
  }
  if (hasTimer) $('off').onclick = () => set(0);
  $('setTimer').onclick = () => set(minutes);
  updateTimer();
};
$('library').onclick = () => {
  const body = baseSheet('library', '声景库', $('library'));
  state.viewTab = 'liked';
  body.insertAdjacentHTML(
    'beforebegin',
    '<div class="tabs"><button id="liked">我的收藏</button><button id="all">全部声景</button></div>'
  );
  function show(tab) {
    state.viewTab = tab;
    pressed($('liked'), tab === 'liked');
    pressed($('all'), tab === 'all');
    body.replaceChildren();
    const items =
      tab === 'liked'
        ? state.list.filter((s) => s.liked).sort((a, b) => b.marked - a.marked)
        : [...state.list].sort((a, b) => b.used - a.used);
    if (!items.length) {
      body.innerHTML = `<div class="empty">${icon('heart')}<p>喜欢现在的声音？<br>收藏后，下次可以直接再听。</p><button id="pinCurrent">收藏当前声景</button></div>`;
      $('pinCurrent').onclick = () => {
        like(scene());
        show('liked');
        focusHere($('liked'));
      };
      return;
    }
    let info = document.createElement('p');
    info.className = 'help';
    info.textContent = state.storage
      ? tab === 'liked'
        ? '点选即可使用，音量和声部调整会自动保存。'
        : '点选即可切换。保留预设和最近创建的声景。'
      : '浏览器未开放存储，只能在本页中使用。';
    body.append(info);
    for (let s of items) {
      let el = document.createElement('div');
      el.className = 'entry' + (scene() === s ? ' current' : '');
      el.innerHTML = `<button class="recall"><img alt=""><span class="words"><strong></strong><small></small></span></button><button class="heart">${icon('heart')}</button>`;
      el.querySelector('img').src = pictures[s.pic];
      el.querySelector('strong').textContent = s.title;
      for (const p of s.parts) {
        let label = document.createElement('span');
        label.textContent = tracks[p.id][0] + ' ' + (p.muted ? 0 : p.level) + '%';
        el.querySelector('small').append(label);
      }
      const [choose, heart] = el.children;
      pressed(heart, s.liked);
      nameButton(heart, (s.liked ? '取消收藏' : '收藏') + s.title);
      choose.onclick = () => {
        closePanel(false);
        changeScene(s.id, 'library');
        focusHere($('play'));
        alignPanel($('play'));
      };
      heart.onclick = () => {
        const scroll = body.scrollTop,
          idx = [...body.querySelectorAll('.heart')].indexOf(heart);
        like(s);
        show(tab);
        body.scrollTop = scroll;
        const marks = body.querySelectorAll('.heart');
        focusHere(marks[Math.min(marks.length - 1, idx)] || $('liked'));
      };
      body.append(el);
    }
  }
  for (let id of ['liked', 'all'])
    $(id).onclick = () => {
      show(id);
      body.scrollTop = 0;
    };
  show('liked');
};
const examples = [
  ['rain', '雨落竹林，远处有雷声'],
  ['sea', '海边日落，轻轻的钢琴声'],
  ['fire', '雪夜木屋，壁炉和风铃'],
];
function showIdeas() {
  if (state.job || state.panel === 'ideas') return;
  firstEntry = false;
  tell('');
  state.panel = 'ideas';
  state.returnTo = null;
  $('shade').hidden = $('ideas').hidden = false;
  $('app').inert = true;
  $('tip').hidden = true;
  $('examples').replaceChildren();
  for (let [id, title] of examples) {
    const btn = document.createElement('button');
    btn.className = 'option';
    btn.innerHTML = sym(id) + title + icon('diag');
    btn.onclick = () => {
      textInput.value = title;
      focusHere(textInput);
      textInput.setSelectionRange(title.length, title.length);
      edit();
    };
    $('examples').append(btn);
  }
  light('focus');
  requestAnimationFrame(() => alignPanel(form));
}
function hideIdeas() {
  closePanel(false);
  light('hold');
  focusHere(form.querySelector('button.send'));
}
function edit() {
  state.draft = textInput.value;
  save();
  $('tip').hidden = true;
  light('edit');
}
textInput.addEventListener('focus', showIdeas);
textInput.addEventListener('input', edit);
// The native input retains selection and IME. Only the area just before the caret picks up color.
function tintCaret() {
  const input = textInput;
  input.classList.remove('ink');
  if (
    composing ||
    document.activeElement !== input ||
    !input.value ||
    input.selectionStart !== input.selectionEnd ||
    !input.selectionStart
  )
    return;
  const c = $('glow').getContext('2d');
  if (!c) return;
  const style = getComputedStyle(input);
  c.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  const x = c.measureText(input.value.slice(0, input.selectionStart)).width - input.scrollLeft;
  input.style.setProperty('--cursor', x + 'px');
  input.classList.add('ink');
}
let composing = false;
textInput.addEventListener('compositionstart', () => {
  composing = true;
  tintCaret();
});
textInput.addEventListener('compositionend', () => {
  composing = false;
  tintCaret();
});
for (const type of ['input', 'focus', 'blur', 'scroll', 'select', 'keyup', 'click'])
  textInput.addEventListener(type, () => requestAnimationFrame(tintCaret));
document.addEventListener('selectionchange', () => {
  if (document.activeElement === textInput) tintCaret();
});
$('closeIdeas').onclick = hideIdeas;
function pending(flag) {
  form.classList.toggle('busy', flag);
  form.querySelector('.busy-state').hidden = !flag;
  form.setAttribute('aria-busy', String(flag));
  $('transfer').hidden = !flag || state.small.matches;
  if (flag) {
    $('live').textContent = '正在调配声景，可按 Escape 取消';
    transfer = now();
    textInput.blur();
    $('ideas').hidden = true;
    state.panel = 'working';
    focusHere($('abort'));
    light('send');
  }
}
function cancelRequest() {
  clearTimeout(state.job);
  state.ticket++;
  state.job = 0;
  pending(false);
  showIdeas();
  focusHere(textInput);
  $('live').textContent = '已取消，输入已保留';
}
$('abort').onclick = cancelRequest;
form.onsubmit = (e) => {
  e.preventDefault();
  if (composing || state.job) return;
  const text = textInput.value.trim();
  if (state.panel !== 'ideas') {
    focusHere(textInput);
    showIdeas();
  }
  if (!text) return;
  const candidate = match(text);
  if (!candidate) {
    $('tip').textContent = '没有找到对应的声音。试试海浪、雨声、鸟鸣或钢琴。';
    $('tip').hidden = false;
    focusHere(textInput);
    return;
  }
  goal = candidate.pic;
  const ticket = ++state.ticket;
  pending(true);
  state.job = setTimeout(
    () => {
      if (ticket !== state.ticket) return;
      state.job = 0;
      pending(false);
      textInput.value = state.draft = '';
      state.list.splice(state.list.indexOf(scene()) + 1, 0, candidate);
      const spare = state.list
        .filter((s) => !s.liked && !/^s[0-5]$/.test(s.id) && s !== candidate)
        .sort((a, b) => b.used - a.used);
      if (spare.length > 19) {
        const old = new Set(spare.slice(19));
        state.list = state.list.filter((s) => !old.has(s));
      }
      closePanel(false);
      light('hold');
      changeScene(candidate.id, 'create');
      focusHere($('play'));
      alignPanel($('play'));
    },
    state.small.matches ? 700 : 1160
  );
};
function keyboardLayout() {
  const el = document.activeElement,
    port = window.visualViewport;
  const typing = el === textInput || el === $('custom');
  const gap = port && port.scale < 1.1 && typing ? Math.max(0, window.innerHeight - port.height) : 0;
  document.body.style.paddingBottom = gap > 80 ? gap + 'px' : '';
  if (typing) requestAnimationFrame(() => alignPanel(el === textInput ? form : $('setTimer')));
}
window.visualViewport?.addEventListener('resize', keyboardLayout);
document.addEventListener('focusin', keyboardLayout);
document.addEventListener('focusout', () => requestAnimationFrame(keyboardLayout));
load();
textInput.value = state.draft;
render();
refreshView();
