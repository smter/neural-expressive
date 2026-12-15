/* Play the recorded entrance once. Only ongoing work or a moving focus
   continues. A finished action rests until replayed. All times are in
   60 Hz design frames, independent of the display refresh rate. */
const LightDemos = (() => {
  'use strict';
  // Source start, end, representative still, painter, optional continuation.
  const drift = speed => (end, t) => end + t * speed;
  const sway = (range, period) => (end, t) => end - range * (1-Math.cos(2*Math.PI*t/period))/2;
  const cues = {
    generating: [763, 824, 782, (c,f) => Surfaces.generating(c,f,true), drift(1)],
    phone: [891, 929, 911, Surfaces.phone, drift(0.22)],
    create: [1119, 1153, 1140, Surfaces.create, drift(0.46)],
    clock: [1154, 1186, 1166, Surfaces.clock, drift(0.32)],
    packing: [1187, 1215, 1209, Surfaces.packing, drift(0.41)],
    focus: [1284, 1349, 1332, Surfaces.focus, sway(65, 320)],
    pulse: [1350, 1414, 1389, Surfaces.pulse, sway(35, 320)],
    dock: [1415, 1470, 1439, (c,f) => Surfaces.dock(c,f,false), drift(0.24)],
    task: [1471, 1503, 1484, Surfaces.task, drift(0.59)],
    watch: [1504, 1536, 1519, Surfaces.watch],
    plan: [1537, 1796, 1561, drawPlan],
  };

  function sample(key, elapsed, reduced, alternate) {
    const [start,end,still,,tail] = cues[key];
    const t = elapsed - (end-start);
    if (reduced) return {frame:alternate ? end : still, running:false};
    // The first blue exposure is only a few film frames. Let it read at
    // inspection speed before the rim continues its first full revolution.
    if (key === 'generating' && elapsed < 145) {
      const frame = elapsed < 16 ? 763+elapsed : elapsed < 106 ? 779+(elapsed-16)/15 : 785+elapsed-106;
      return {frame,running:true};
    }
    if (key === 'generating') return {frame:end+2*Math.floor((elapsed-145)/2),running:true};
    if (t < 0) return {frame:start+elapsed, running:true};
    // Paint sustained effects at most 30 times a second. Keep the original
    // time origin rather than restarting a timer when a frame is missed.
    return {frame:tail ? tail(end, 2*Math.floor(t/2)) : end, running:!!tail};
  }

  function drawPlan(ctx, frame) {
    const pose = Surfaces.planPose(frame);
    // Hold the subject's size through the camera cut on the second turn.
    const scale = frame < 1598 ? 1 : frame < 1602 ? 1+(frame-1598)*0.05 : 1.55-0.15*Math.min(1,(frame-1602)/12);
    ctx.scale(scale,scale);
    Surfaces.plan(ctx, frame);
    const host = ctx.canvas.parentElement;
    const done = pose.percent === 100;
    const pct = host.querySelector('.plan-pct');
    const text = `${pose.percent}% complete`;
    if (pct.textContent !== text) pct.textContent = text;
    if (host.classList.contains('is-ready') !== done) {
      host.classList.toggle('is-ready',done);
      host.setAttribute('aria-label', done ? 'Itinerary ready. View itinerary' : 'View itinerary');
    }
  }

  function mount(motion, trip) {
    const items = new Map();
    let raf = 0;
    function release(item) {
      item.manual = null;
      item.painted = null;
      item.last = null;
      item.host.classList.remove('adjusted');
    }
    function schedule() {
      if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      raf = 0;
      if (document.hidden) return;
      for (const item of items.values()) {
        if (!item.visible || (item.group.paused && item.painted != null && !motion.matches)) continue;
        if (item.last != null && !motion.matches) item.elapsed += (now - item.last)*0.06;
        const stopped = item.key === 'task' && trip.stopped;
        const {frame,running} = stopped || item.manual != null
          ? {frame:stopped ? 1503 : item.manual,running:false}
          : sample(item.key,item.elapsed,motion.matches,item.alternate);
        item.last = running ? now : null;
        if (frame !== item.painted) {
          const {canvas,ctx} = item;
          ctx.clearRect(0,0,canvas.width,canvas.height);
          ctx.save(); ctx.translate(canvas.width/2,canvas.height/2);
          cues[item.key][3](ctx,frame,trip); ctx.restore();
          if (item.range && item.manual == null) {
            const [start,end] = cues[item.key];
            item.range.value = Math.round((frame-start)*100/(end-start));
          }
          if (item.key === 'phone' && (frame <= 930 || !(item.painted > 930))) {
            const {zoom,rise} = Surfaces.phonePose(frame);
            const plane = canvas.nextElementSibling;
            plane.style.setProperty('--zoom',zoom);
            plane.style.setProperty('--rise',`${rise/10.4}%`);
            plane.style.opacity = Energy.unit(frame,894,901);
          }
          if (item.key === 'dock') {
            // Reveal native controls as the shell opens, without rescaling text.
            const alpha = Math.min(1,Math.max(0,(frame-1416)/8));
            const form = canvas.nextElementSibling;
            if (form.style.opacity !== String(alpha)) form.style.opacity = alpha;
          }
          item.painted = frame;
        }
        if (item.running !== running) {
          item.running = running;
          updateControl(item.group);
        }
        if (running && !item.group.paused) schedule();
      }
    }
    function updateControl(group) {
      const done = group.items.every(item => item.running === false);
      const action = done || group.items.some(item => item.manual != null) ? 'Replay' : group.paused ? 'Play' : 'Pause';
      group.control.dataset.action = action;
      group.control.title = `${action} animation`;
      group.control.setAttribute('aria-label', `${action} ${group.name}`);
    }
    function reset(item) {
      release(item);
      item.elapsed = 0;
      item.last = null;
      item.running = true;
    }
    function setPaused(group, paused) {
      group.paused = paused;
      for (const item of group.items) item.last = null;
      updateControl(group); schedule();
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = items.get(entry.target);
        item.visible = entry.isIntersecting && entry.intersectionRatio > 0;
        item.last = null;
        if (!item.visible && !item.group.paused && !motion.matches) {
          const editing = ['dock','phone'].includes(item.key) && (entry.target.matches(':focus-within') || entry.target.querySelector('input').value);
          if (!editing && item.manual == null) reset(item);
          updateControl(item.group);
        }
      }
      schedule();
    }, {threshold:[0,0.001]});
    for (const scene of document.querySelectorAll('.light-scene')) {
      const intro = scene.previousElementSibling;
      const control = document.createElement('button');
      control.type = 'button'; control.className = 'scene-control';
      intro.append(control);
      const group = {control, name:scene.getAttribute('aria-label'), items:[], paused:false};
      for (const host of scene.querySelectorAll('[data-light]')) {
        const canvas = host.querySelector('canvas');
        const key = host.dataset.light;
        const item = {key, host, canvas, ctx:canvas.getContext('2d'), group, elapsed:0, running:true};
        items.set(host,item); group.items.push(item); observer.observe(host);
        if (key === 'dock' || key === 'phone') {
          // The keyboard and focus ring stay put through edits and voice input.
          host.addEventListener('focusin', () => {
            item.elapsed = Math.max(item.elapsed, 40);
            item.alternate = true; schedule();
          });
          continue;
        }
        if (key === 'focus' || key === 'pulse') {
          const range = item.range = host.querySelector('input');
          range.addEventListener('input', () => {
            const [start,end] = cues[key];
            item.manual = start+(end-start)*range.valueAsNumber/100;
            item.last = null; item.painted = null;
            host.classList.add('adjusted');
            updateControl(group); schedule();
          });
          range.addEventListener('keydown',event => {
            if (event.key === 'Escape') { reset(item); setPaused(group,false); }
          });
        }
      }
      updateControl(group);
      control.addEventListener('click', () => {
        if (control.dataset.action === 'Replay' || group.items.some(item => item.manual != null)) {
          group.items.forEach(reset); setPaused(group,false);
        } else setPaused(group,!group.paused);
      });
    }
    function refresh() {
      cancelAnimationFrame(raf); raf = 0;
      for (const item of items.values()) item.last = null;
      schedule();
    }
    motion.addEventListener('change', refresh);
    document.addEventListener('visibilitychange', refresh);
    return {replay(key) {
      const item = items.get(document.querySelector(`[data-light="${key}"]`));
      reset(item); setPaused(item.group,false);
    },refresh() {
      for (const item of items.values()) item.painted = null;
      schedule();
    }};
  }
  return {mount,sample};
})();
