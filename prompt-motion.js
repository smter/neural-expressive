/* A short trace for focus and send. Edits add a little travel to the same
   field and carry its current pose forward, even during rapid typing. */
const PromptMotion = (() => {
  'use strict';
  const {clamp, mix, unit} = Energy;
  const easeOut = t => 1 - (1 - t) ** 3;
  const tint = length => clamp(length / 22);

  function create() {
    let from = {phase:0, hue:0, lift:0}, to = from;
    let start = 0, duration = 0, traceStart = -Infinity, trace = '';

    function sample(now, reduced = false) {
      const t = reduced || !duration ? 1 : unit(now - start, 0, duration);
      const u = easeOut(t);
      const send = trace === 'send';
      const progress = reduced ? 1 : unit(now - traceStart, 0, send ? 1080 : 860);
      return {
        phase: mix(from.phase, to.phase, u),
        hue: mix(from.hue, to.hue, u),
        lift: reduced ? 0 : from.lift * (1 - u) + to.lift * Math.sin(Math.PI * t) * (1 - t),
        // Continue from the resting left bend on focus. A submission starts
        // at the send button and travels under the text before turning up.
        frame: mix(send ? 54 : 157, 261, progress),
        alpha: trace && progress < 1 ? (send ? 1 : 0.72) * unit(progress, 0, 0.12) * (1 - unit(progress, 0.62, 1)) : 0,
        active: t < 1 || progress < 1,
      };
    }

    function cue(kind, now, length) {
      from = sample(now);
      start = now;
      if (kind !== 'edit') {
        trace = kind === 'focus' || kind === 'send' ? kind : '';
        traceStart = trace ? now : -Infinity;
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
