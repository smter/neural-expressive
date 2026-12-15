# From a moving source to a live control

[Inspect eight poses](../assets/11-opening.png) or [step the local renderer](../assets/opening/index.html). This case uses the first six seconds of *Limitless* v42 at 30 fps. The other player follows *Sizzle* v32 at 60 fps. Frame IDs are local to each edit.

## Read the first six seconds

| v42 frames | What survives a slow comparison | What to try in a new product |
| --- | --- | --- |
| 1–50 | The left tip sharpens early. The halo peaks near F13. The silhouette closes around F20. The light continues to recede. | Keep one edge registered while opacity, focus and spread change separately. |
| 78–99 | The center moves down from about y540 to y625 in the 1080 px frame. The reversal starts slowly. | A small downward anticipation can prepare a larger upward move. Remove the preceding hold first when shortening. |
| 100–121 | A colored tip rotates about 190° through F112. Travel slows near the apex while rotation continues. | Follow one colored feature through a turn. Symmetric outlines can conceal a quarter turn. |
| 122–132 | The vertical exposure grows during descent. The bright core reaches roughly y672, y841 and y918 on the last three frames. Points appear at F131. | Integrate color along the path. Begin the receiving motion while the emitter is still visible. |
| 133–141 | At F133 the center goes dark for a beat while light still moves along the floor. A cyan arc appears at F134. Detail peaks near the bottom, middle and top at about F135, F138 and F141. | Split the floor response. The left foot leads. Raise two nearly upright folds along the sides. A centered ripple produces the wrong direction. |
| 142–179 | A curved blue remnant settles lower. Fine stippling moves under the lower rim after the wider surface dims. | Keep a subtle local texture alive while the large field exits. Transfer emphasis to the first useful control. |

The player's circle mode studies the v42 dot shape. The diamond option combines those trajectories with the concave marks from v32. On a portrait surface reduce the column count before stretching the field. Keep staggered rows and negative space. Compare both shapes with lighting disabled, then inspect the brightest seam separately.

## The product adds a handoff

[Opening.projection](../assets/opening/opening.js) measures a live form and directs the arc toward its upper edge, about one third of the way across. The example begins that transfer at design frame 157 and completes the page reveal at 207. Frames after 179 belong to the demo. Flatten and widen the same reflection, show the plus and hint in order, and release the already positioned input. A skip, keyboard focus during the reveal or a ready result should take precedence. Avoid making a visitor wait for an identity sequence on a routine launch.

The local player shows the six-second study alone. Its five scripts are ordered in the HTML. Allocate a 1920 × 1080 drawing buffer once for this renderer. `Preloader.createRenderer(canvas)` returns a function of a source frame and optional layer settings. Prefer a small, clipped surface for a product and profile the target device before adopting a full-frame effect. An inexpensive static alternative is the final lit edge on an otherwise ready control.

For a live field load [energy.js](../assets/energy.js) and [prompt-motion.js](../assets/prompt-motion.js) as classic scripts in that order. Create one `PromptMotion.create()` per control. Cue `hold` before an intro, `idle` on release, `focus` on activation, `edit` with the text length, `send` on submit and `settle` on cancel. Supply a consistent millisecond clock to `cue(kind, now, length)` and `sample(now, reducedMotion)`. When the task disappears, suspend the clock. Draw the optional outgoing reflection first. The 290 ms overlap covers an immediate submit from a lit edge.

```js
// ctx is a cleared, padded layer. x, y are the field center in its coordinates.
function drawEdge(ctx, motion, now, reduced, x, y, w, h) {
  const pose = motion.sample(now, reduced);
  for (const edge of [pose.outgoing, pose]) {
    if (edge?.alpha) Energy.ribbon(ctx, x, y, w, h, edge.head, edge.span, edge.alpha);
  }
  return pose.active;
}
```

Use the same sampled pose for the still and the first moving frame. Wake the drawing loop on events and resize. Repaint only while active and visible. Keep the real text, pointer targets and focus indicator in the native UI. [Prompt and field anatomy](energy-and-cadence.md)
