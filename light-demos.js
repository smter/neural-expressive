/* Play once as each surface comes into view. Local controls replay the same
   choreography. A background tab or an offscreen row consumes no frames. */
const LightDemos = (() => {
  'use strict';
  // Source start, end, representative still, painter, optional ambient drift.
  const cues = {
    generating: [763, 824, 795, Surfaces.generating],
    phone: [891, 929, 911, Surfaces.phone, true],
    create: [1119, 1153, 1140, Surfaces.create],
    clock: [1154, 1186, 1166, Surfaces.clock],
    packing: [1187, 1213, 1209, Surfaces.packing],
    focus: [1284, 1349, 1332, Surfaces.focus],
    pulse: [1350, 1414, 1389, Surfaces.pulse],
    dock: [1415, 1470, 1439, (ctx, f) => Surfaces.dock(ctx, f, false)],
    task: [1471, 1503, 1484, Surfaces.task],
    watch: [1504, 1536, 1519, Surfaces.watch],
    plan: [1537, 1667, 1561, drawPlan],
  };

  // Retain the scale of the subject when the film cuts to a distant phone.
  function drawPlan(ctx, frame) {
    const pose = Surfaces.planPose(frame);
    const scale = pose.small ? 1.4 : 1;
    ctx.scale(scale,scale);
    Surfaces.plan(ctx, frame);
    const pct = ctx.canvas.parentElement.querySelector('.plan-pct');
    const text = `${pose.percent}% complete`;
    if (pct.textContent !== text) pct.textContent = text;
  }

  function mount(motion) {
    const items = new Map();
    let raf = 0;
    function schedule() {
      if (!raf && !document.hidden) raf = requestAnimationFrame(tick);
    }
    function tick(now) {
      raf = 0;
      for (const item of items.values()) {
        if (!item.visible || document.hidden) continue;
        const [start, end, still, draw, drift] = item.cue;
        if (item.last != null) item.elapsed += (now - item.last) * 0.06;
        item.last = now;
        const frame = motion.matches ? (item.alternate ? end : still) :
          start + (drift ? item.elapsed : Math.min(end - start, item.elapsed));
        if (frame !== item.painted) {
          const {canvas, ctx} = item;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2);
          draw(ctx, frame); ctx.restore();
          item.painted = frame;
        }
        if (!motion.matches && (frame < end || drift)) schedule();
      }
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const item = items.get(entry.target);
        item.visible = entry.intersectionRatio >= 0.32;
        item.last = null;
      }
      schedule();
    }, {threshold:[0, 0.32]});
    for (const button of document.querySelectorAll('[data-light]')) {
      const canvas = button.querySelector('canvas');
      const item = {canvas, ctx:canvas.getContext('2d'), cue:cues[button.dataset.light], elapsed:0};
      items.set(button, item);
      observer.observe(button);
      const replay = () => {
        item.alternate = !item.alternate;
        item.elapsed = 0; item.last = null; schedule();
      };
      button.addEventListener('click', replay);
      if (button.dataset.light === 'dock') button.addEventListener('focusin', replay);
    }
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', () => {
      for (const item of items.values()) item.last = null;
      schedule();
    });
  }
  return {mount};
})();
