/* The six-second v42 study shares one frame clock. Seeking never relies on
   a previous render. Impact mode retains the isolated F131–179 surface. */
const Preloader = (() => {
  'use strict';
  const {first:impact, fps, anchor, width, height} = DotSurface;
  const {last} = Afterglow;

  function createRenderer(canvas) {
    const field = DotSurface.createRenderer(canvas);
    const edges = EdgeLight.createRenderer(canvas);
    const glow = Afterglow.createRenderer(canvas);
    const ctx = canvas.getContext('2d');
    let flight;
    return (frame, {mode = 'full', lit = true, shape = 'diamond', showEdges = true, showGlow = true, projection} = {}) => {
      const full = mode === 'full';
      const f = Math.max(full ? 0 : impact, Math.min(frame, last));
      if (f > impact-1) field(f, lit, shape, projection?.stretch);
      if (f < impact) {
        // Fade the field in only between F130 and F131 on high-refresh displays.
        ctx.save();
        ctx.fillStyle = '#060606';
        ctx.globalAlpha = Math.min(1, impact-f);
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }
      if (showEdges) edges(f);
      if (projection) {
        const {x, y, scaleX, scaleY, rim} = projection;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scaleX, scaleY);
        ctx.translate(-width / 2, -rim);
      }
      if (full && f < 133) {
        flight ??= SparkFlight.createRenderer(canvas);
        flight(f);
      }
      if (showGlow) glow(f);
      if (projection) ctx.restore();
    };
  }
  return {impact, fps, anchor, last, createRenderer};
})();
