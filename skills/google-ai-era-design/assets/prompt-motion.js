/* Give the moving perimeter and the response to edits separate clocks. */
const PromptMotion = (() => {
  'use strict';
  const {clamp, mix, unit} = Energy;
  const easeOut = t => 1 - (1 - t) ** 3;
  const smooth = t => t * t * (3 - 2 * t);
  const tint = length => clamp(length / 22) ** 2.5;
  // The bright blue stop sits 0.1 spans behind the tip, at the landing
  // point of Opening.projection. Ease into exactly one turn in 8.8 seconds.
  const seam = {head:0.658, span:0.51, alpha:1};
  function idleHead(elapsed) {
    const ramp = 400;
    const distance = elapsed < ramp ? elapsed ** 2 / (2 * ramp) : elapsed - ramp / 2;
    return seam.head + distance / 8600;
  }

  function create() {
    let from = {phase:0, hue:0, lift:0}, to = from;
    let start = 0, duration = 0, traceStart = 0, trace = 'idle', origin = seam.head, strength = 1;

    function rim(now, reduced) {
      if (trace === 'hold') return seam;
      if (reduced) return trace === 'idle' ? seam : {head:0, span:0, alpha:0};
      const elapsed = Math.max(0, now - traceStart);
      if (trace === 'idle') return {
        head:origin + (idleHead(elapsed) - seam.head), span:seam.span,
        alpha:mix(strength, 1, smooth(unit(elapsed, 0, 360))),
      };
      if (trace === 'focus') {
        const u = unit(elapsed, 0, 860);
        return {head:origin + 0.098 * u + 0.17 * u ** 2, span:seam.span, alpha:strength * (1 - smooth(unit(u, 0.23, 1)))};
      }
      if (trace === 'send') {
        // The visible blue lead trails the transparent tip by ~0.045 laps.
        // Keep it lit until it has rounded the right bend, then dissolve.
        const u = unit(elapsed, 0, 1080);
        return {
          head:0.04 + 1.04 * u,
          span:0.09 + 0.39 * smooth(unit(u, 0, 0.39)),
          alpha:smooth(unit(u, 0, 0.05)) * (1 - smooth(unit(u, 0.935, 1))),
        };
      }
      return {head:0, span:0, alpha:0};
    }

    function sample(now, reduced = false) {
      const t = reduced || !duration ? 1 : unit(now - start, 0, duration);
      const u = easeOut(t);
      const edge = rim(now, reduced);
      if (trace === 'send' && strength && !reduced && now < traceStart+290) {
        // A chip or tour can submit directly from idle. Let the old reflection
        // finish under the new one instead of cutting to a black outline.
        const t = unit(now-traceStart,0,290);
        edge.outgoing = {head:origin+t*.034,span:seam.span,alpha:strength*(1-smooth(t))};
      }
      return {
        phase:mix(from.phase, to.phase, u),
        hue:mix(from.hue, to.hue, u),
        lift:reduced ? 0 : from.lift * (1 - u) + to.lift * Math.sin(Math.PI * t) * (1 - t),
        ...(edge.alpha === 0 ? {head:0, span:0, alpha:0} : edge),
        ...(edge.outgoing && {outgoing:edge.outgoing}),
        active:!reduced && trace !== 'hold' && (t < 1 || edge.alpha > 0),
      };
    }

    function cue(kind, now, length = 0) {
      if (kind === 'idle' && trace === 'idle') return;
      from = sample(now);
      start = now;
      if (kind !== 'edit') {
        // A held reveal has no hidden running clock. Even a focus event
        // during the last title fade must begin at the visible pose.
        origin = from.alpha ? from.head : seam.head;
        strength = from.alpha;
        trace = kind;
        traceStart = now;
      }
      if (kind === 'focus') {
        duration = 1120;
        from = {phase:0, hue:tint(length) * 0.6, lift:0};
        to = {phase:0.22, hue:tint(length), lift:0.12};
      } else if (kind === 'edit') {
        duration = 520;
        to = {phase:from.phase + 0.105, hue:tint(length), lift:0.25};
      } else {
        duration = kind === 'send' ? 1080 : 450;
        to = {phase:from.phase + (kind === 'send' ? 0.52 : 0.06), hue:tint(length), lift:0};
      }
    }
    return {sample, cue};
  }
  return {create};
})();
