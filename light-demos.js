/* Play once as each surface comes into view. Local controls replay the same
   choreography. A background tab or an offscreen row consumes no frames. */
const LightDemos = (() => {
  'use strict';
  // Source start, end, representative still, painter.
  const cues = {
    generating: [763, 824, 795, Surfaces.generating],
  };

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
        const [start, end, still, draw] = item.cue;
        if (item.last != null) item.elapsed += (now - item.last) * 0.06;
        item.last = now;
        const frame = motion.matches ? (item.alternate ? end : still) : Math.min(end, start + item.elapsed);
        if (frame !== item.painted) {
          const {canvas, ctx} = item;
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.save(); ctx.translate(canvas.width / 2, canvas.height / 2);
          draw(ctx, frame); ctx.restore();
          item.painted = frame;
        }
        if (!motion.matches && frame < end) schedule();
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
      button.addEventListener('click', () => {
        item.alternate = !item.alternate;
        item.elapsed = 0; item.last = null; schedule();
      });
    }
    motion.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', () => {
      for (const item of items.values()) item.last = null;
      schedule();
    });
  }
  return {mount};
})();
