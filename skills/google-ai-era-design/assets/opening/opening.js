/* The final light belongs to the page. Coordinates below tie it to the live
   form, leaving the original 16:9 preview and its source clock untouched. */
const Opening = (() => {
  'use strict';
  const {width, height} = DotSurface;
  const start = 157, interactive = 190, end = 207;
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(frame, start, finish) {
    const t = Math.max(0, Math.min(1, (frame - start) / (finish - start)));
    return t * t * (3 - 2 * t);
  }

  // The floor fills both axes. Counter its horizontal stretch for the mark
  // and the blue bowl, then guide the bright lower rim into the blue tail.
  function projection(frame, viewport, form) {
    const x = width / viewport.width;
    const y = height / viewport.height;
    const travel = ease(frame, start, 181);
    const flatten = ease(frame, 163, 182);
    const spread = ease(frame, 169, 185);
    const rim = 539;
    return {
      stretch: Math.max(1, x / y),
      x: mix(width / 2, (form.left + form.width * 0.32) * x, travel),
      y: mix(rim, form.top * y, travel),
      scaleX: mix(x / y, form.width * 0.26 * x / 109, spread),
      scaleY: mix(1, Math.max(0.04, form.height * 0.06 * y / 109), flatten),
      rim,
    };
  }

  function reveal(frame) {
    return {
      film: 1 - ease(frame, 171, interactive),
      controls: 1 - ease(frame, 169, interactive),
      light: ease(frame, 175, 192),
      plus: ease(frame, 181, 193),
      text: ease(frame, 185, 198),
      page: ease(frame, 189, end),
    };
  }
  return {start, interactive, end, projection, reveal};
})();
