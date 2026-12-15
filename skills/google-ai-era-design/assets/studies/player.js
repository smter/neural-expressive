(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const c = document.querySelector('canvas').getContext('2d', {alpha:false});
  const video = document.querySelector('video');
  const rate = 60, last = FilmScore.at(-1).end;
  let f = 938, chapter = -1, animation = 0, url = '';
  const names = FilmScore.map((s, i) => `${String(i+1).padStart(2,'0')}   ${s.name}`);
  names.forEach((label, i) => get('chapter').add(new Option(label, i)));

  function syncVideo() {
    if (!url || !video.readyState || video.seeking || !Number.isFinite(video.duration)) return;
    const target = Math.max(0, Math.min((f+0.5)/rate, video.duration-0.001));
    if (Math.abs(video.currentTime-target)>0.001) video.currentTime = target;
  }
  function render(frame) {
    f = Math.max(0, Math.min(last, Math.round(frame)));
    const index = FilmScore.findIndex(s => s.end>=f);
    const scene = FilmScore[index];
    if (chapter !== index) {
      chapter = index;
      get('chapter').value = index;
      get('cues').replaceChildren(...scene.cues.map(([at,label]) => {
        const button = document.createElement('button');
        button.textContent = `F${at} · ${label}`;
        button.onclick = () => jump(at);
        return button;
      }));
    }
    const cue = scene.cues.filter(([at]) => at<=f).length-1;
    Array.from(get('cues').children).forEach((b,i) => b.setAttribute('aria-current',String(i===cue)));
    get('beat').textContent = `${scene.cues[cue][1]}  ·  F${scene.start}–${scene.end}`;
    get('frame').value = f;
    get('seek').value = f;
    get('time').textContent = `${(f/rate).toFixed(3)} s`;
    Studies.draw(c,f);
    syncVideo();
  }
  get('cts-aurora-bg').addEventListener('load', () => { if (f >= 1855 && f < 2047) render(f); });
  function pause() {
    cancelAnimationFrame(animation); animation = 0; get('play').textContent = 'Play';
  }
  function jump(frame) { pause(); render(frame); }
  function play() {
    if (animation) return pause();
    const {start,end} = FilmScore[chapter];
    const origin = f===last && !get('loop').checked ? 0 : f;
    const now = performance.now();
    function tick(ts) {
      let frame = origin + Math.floor(Math.max(0,ts-now)*rate*Number(get('speed').value)/1000);
      if (get('loop').checked) frame = start+(frame-start)%(end-start+1);
      if (frame>=last && !get('loop').checked) return jump(last);
      if (frame!==f) render(frame);
      animation = requestAnimationFrame(tick);
    }
    get('play').textContent = 'Pause'; animation = requestAnimationFrame(tick);
  }
  get('play').onclick = play;
  get('prev').onclick = () => jump(f-1);
  get('next').onclick = () => jump(f+1);
  get('seek').oninput = e => jump(+e.target.value);
  get('frame').onfocus = pause;
  get('frame').onchange = e => jump(+e.target.value);
  get('chapter').onchange = e => jump(FilmScore[e.target.value].start);
  get('speed').onchange = get('loop').onchange = () => { if (animation) { pause(); play(); } };
  document.addEventListener('keydown', e => {
    if (['INPUT','SELECT'].includes(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key==='ArrowLeft' || e.key==='ArrowRight') { e.preventDefault(); jump(f+(e.key==='ArrowLeft'?-1:1)); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  function clear() {
    get('reference').hidden = true; get('status').textContent = '';
    video.removeAttribute('src'); video.load();
    if (url) URL.revokeObjectURL(url);
    url = ''; get('file').value = '';
  }
  get('clear').onclick = clear;
  get('file').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    pause(); clear(); url = URL.createObjectURL(file); video.src = url;
    get('reference').hidden = false;
  };
  video.onloadedmetadata = () => {
    if (Math.abs(video.duration-(last+1)/rate)>0.1) get('status').textContent = 'Duration differs from v32. Frame numbers may not match.';
    syncVideo();
  };
  video.onseeked = syncVideo;
  video.onerror = () => { if (url) get('status').textContent = 'This browser could not decode the selected file.'; };
  const initial = location.hash.match(/^#F(\d+)$/i);
  render(initial ? +initial[1] : f);
})();
