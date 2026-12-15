# Energy and conversational cadence

## Perimeter trace · F0–261 and F1757–1789

The black opening has two passes. Let a broad, dim horizon travel right to left and clear. Draw a short blue lead at the lower right of the input, traveling left, around the left cap and back to the right across the top. Drag cyan, green, yellow and a fading warm tail behind it. Keep a gap. The plus resolves before the first word and the first word before the last. In a functional input use this staging on a decorative hint only. Keep entered text sharp.

Use a dedicated shell around the control. Place chips, results and labels outside. Give the drawing surface a margin for bloom. Parameterize the line segments by length and the caps by angle times radius. For a wide control, a spinning conic gradient moves unevenly along the flat edges. Use an edge trace when the path matters. In the light scene keep a filled gray body under the same movement.

```js
// Load assets/energy.js before this script. The example uses a 720 × 180 canvas.
const ctx = document.querySelector('canvas').getContext('2d');
Energy.trace(ctx, 360, 90, 600, 76, 150); // center, outer dimensions, v32 frame
```

For a live loop, `Energy.ribbon(ctx, x, y, width, height, head, span, opacity)` measures both `head` and `span` in fractions of one lap. Zero is the bottom tangent of the right bend. The demo opens with the head at 0.658 and a span of 0.51. Start idle motion from that same pose and ease into its traveling speed. On focus, continue from its current position. On send, let the blue lead round the far bend before fading. Paint the entire contour once per exposure to avoid doubling the glow where colors meet.

## Spark fabric · F836–994

![Rest, editing and the two field exposures](../assets/01-hero-prompt.png)

The star slows at the top and falls on the same axis as the phone. F891 shows a device within the field. At F930 the composer sits alone on a larger texture. F938 is warm and F985 violet. Dark gaps carry as much shape as the points.

1. Start with a staggered lattice. At reference scale try 30 px horizontally, 16 px between rows, odd rows offset 15 px. Scale the pitch with the composition and set a minimum so points survive downsampling.
2. Draw a concave four-point sparkle with quadratic curves. Broad peaks span about 23 px. Keep the surface black between marks. Displace rows and columns continuously and vary both size and alpha with depth. Leave troughs empty. A noisy stamp, a circular cursor ripple or an evenly bright diamond pattern loses the folds.
3. Animate the folds and hue on separate controls. Move the warm upper band toward plum and the lower band toward indigo. Let the shape remain visible at normal brightness. Under text, apply local attenuation or an opaque backing instead of flattening the entire field.
4. Batch marks into depth bands. Clear before each draw, size the backing store for device scale, draw in CSS coordinates and repaint after resizing. Stop a one-shot cue when its pose settles. Keep an ambient layer on its own clock. `field` takes width, height, drift in radians, hue fraction and optional horizontal pitch. The phase and colors are approximations.

```js
function paintField(ctx, width, height, progress) {
  const t = Energy.clamp(progress);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, width, height);
  Energy.field(ctx, width, height, t * 0.58, t);
}
```

### Ambient folds

Try the [live sound mixer study](../assets/guide/index.html#18-soundscape). Watch one dark opening between two crests. The highlight travels through the grid while the surface underneath bends more slowly. The darkest regions stay near the words. In portrait, move the crests to the exposed shoulders of the phone. Check the actual margins with the device in place.

Load [energy.js](../assets/energy.js), then [ambient-field.js](../assets/ambient-field.js). Call `const paint = AmbientField.create()` once per surface. Clear the canvas, then call `paint(ctx, width, height, visibleSeconds)` in CSS coordinates. The fourth argument is time in seconds. The optional fifth argument selects the portrait arrangement. The 36-second cycle is a product choice. Compare several poses, including the last frame against the first. Size and brightness should rise and fall with depth.

Use elapsed visible time. Pause offscreen and in hidden tabs. Hold one pose with reduced motion. Keep the same phase through play, pause, cancellation and resize. In a small input layer, add a gentler drift to `Energy.field` after sampling the edit response. Stop drawing that layer when the input closes. Keep waveforms tied to actual audio and loading cues tied to pending work.

In the typing shot the trailing letters take on the local rose or violet hue. Keep the earlier words a readable neutral. In a live field, position the gradient against the insertion point and update it on horizontal scroll. Respect selection, composition and forced colors. The microphone and three uneven bars remain distinct at F938 and F985. Give each its own target and an accessible name that describes what the product actually does.

A useful regression probe at 1920 × 1080 is the fraction of pixels with red above 12 in rows 0–395. Both source samples are near 21%. This threshold is specific to this black field. Inspect shapes, hue, alignment and drift separately. A matching fraction can hide the wrong pattern.

## Transfer attention to speech · F1784–1854

[Compare the control and four signal poses](../assets/15-voice.png). At F1784 the plus is still present. F1785 replaces it with a stop square. The microphone fades by F1789, the bars emerge on the right and the colored edge becomes very faint by F1825. The film does not establish the duration of a complete repeating lap. The example extends listening into a loop for the interactive version.

Show a stop action immediately on recording. Retire the mic and grow bars from a right-hand row of dots toward the center. Lower the rim as the waveform becomes legible. Envelope a real meter with `exp(-4.2 * x * x)` for normalized `x` from −1 to 1. Round bar ends and retain small end dots. If audio input is denied, restore the mic and explain how to type. Never animate a successful recording state on failure.

## Task progress · F1415–1667

Keep the teal accent across the input, task card, watch and progress. The highlight moves from above the field to its inner edge. It gathers under the card and follows the suggestion on the watch. Keep those trajectories separate from scrolling text.

For the itinerary, sample the silhouette in polar coordinates. The example fades a ten-lobed term into a fourth harmonic with a smaller eighth harmonic to soften the corners. Add a brief oval stretch through the turn. Animate the angle of the fourfold term independently from the moving light and its distorted spark field. Keep the text upright. F1601–1602 is a cut. The jump in the percentage is an edit. See [Motion in products](motion-in-products.md) for looping, completion and alternatives to a drawing surface.

## Conversation and cancellation · F2047–2524

![Question, review, response and booking source](../assets/02-cadence.png)

| Event | Visible owner | What exits |
| --- | --- | --- |
| Invoke, F2060–68 | Bar grows down into a panel, preserving its top edge | Inbox chrome |
| Ready, F2153–2170 | Greeting focuses once, listening becomes available | Initial blur |
| Speak, F2232 | Right-aligned transcript grows in place | Greeting |
| Work, F2332 and F2365 | Center label changes from reviewing to scanning | Voice activity and transcript emphasis |
| Answer, F2399 | Left-aligned text, stable and readable | Work label |
| Ground, F2462 onward | Answer shifts up to admit sources | Strong ambient wash |

In a real integration bind labels to actual work and cite only available sources. A reset invalidates pending timers and the previous request. Ignore late responses. On error retain the draft, remove any active recording or generating indicator, and expose retry. Under reduced motion swap the same labels immediately on state change. Announce meaningful changes through a polite status region. Avoid announcing every bar or partial character.
