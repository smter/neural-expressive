# From the film to a working product

Start with the resting screen. Ask what changed, where to look and what action remains available. A useful cue answers one of those questions even when playback is disabled. Preserve the host's typography, contrast, naming and input semantics. Transfer the movement to the existing control and use the product's accent color.

## Read the light in context

The frame numbers below refer to the 60 fps v32 film. Each row gives a visual observation and a possible design decision. The film cuts away from many interactions before they end. The demo's loops and completion are interpretations.

| Frames | What to look for | How to adapt it |
| --- | --- | --- |
| 763–824 | A blue fill crosses first. A softer light travels along the contour. Badges change on a third rhythm. | Keep the label still. On a long wait let just the rim continue from its existing position. Exit on response, error or cancel. |
| 891–929 | The phone pulls back as the greeting, keyboard and composer rise by different amounts. Dense marks emerge close to the input. | In a real keyboard transition, follow the visible field bounds. Hold the user's caret and scroll position steady while the light moves underneath. |
| 1119–1153 | Create lights up from below and then along the upper-left curve. | Clip a second exposure to the control's own corner radius. Avoid moving the hit target. |
| 1154–1186 | On the clock the voice light stays near six o'clock as the hands remain legible. | Put a small live signal below the content. Gate it on actual recording or explicitly label the simulation. |
| 1187–1215 | The packing list glows from the lower right, spreads, then recedes. Labels arrive in sequence. | Let the light change after the rows settle. Replaying the row reveal would make existing items look new. |
| 1284–1349 | The left edge stays defined while the right edge grows soft. | Change the local blur independently of the stretch. Keep text, hit testing and the focus ring on a sharp layer. |
| 1350–1414 | A band of dots stretches into short bars at different times. | Separate the traveling emphasis from the spacing of the marks. Drive a live meter with signal strength. |
| 1415–1470 | A ridge above the phone field moves inward. The mic has its own soft boundary. | Use a stable editable control. Keep one independent action and accessible name per icon. A waveform alone does not identify its function. |
| 1471–1503 | A task highlight gathers at the lower-right corner while an indicator travels horizontally. | Keep the indicator tied to work. Place cancel and details on the interactive layer. |
| 1504–1536 | The watch message and suggestion slide on different paths. Small highlights hug the suggestion's lower edge. | Measure both baselines. Keep a clear gap at every sample. Stop scrolling as soon as the suggestion is readable. |
| 1537–1667 | A soft shape rotates and recoils. The spark field behind it lags and curls. The camera cuts while the displayed percentage advances. | Keep a separate phase for the trailing marks. Stop on the actual result. The demo's continuation from 57% to a check mark is an example. |

## Choose a lifetime

- **Entry**. At the handoff, sample the current position, direction, brightness, blur and spread. Carry them into the first moving frame. An initial still with a different leading point creates a jump even with a perfect easing curve.
- **Editing**. Acknowledge the most recent change close to the caret. Leave earlier text neutral. Avoid replaying entrance geometry on focus, IME composition or every keystroke. Respect selection, horizontal scrolling and forced colors.
- **Waiting**. Loop the smallest cue that communicates ongoing activity. Wrap a contour by arc length. A repeating bloom can use `(1 - cos(2πt/T)) / 2` to meet its starting value with zero velocity. A position on a moving path should retain its velocity at the join. Do not run a one-shot reveal in reverse.
- **Handoff**. Continue from the current phase as the new actor’s color takes over. Pause the affected trace for a human decision. Keep the action and named actor visible. [See the workflow example](product-workflows.md#carry-identity-through-the-handoff).
- **Finished**. Let the durable result replace the cue for that operation. Stop scheduling its frames. Other active steps keep their own indicators. Show a percentage only when the application has a measured value. Announce significant changes once.
- **Interrupted**. Stop the interrupted cue, invalidate the old request and preserve the draft and any confirmed work. Show recovery where the work started. Returning to a real screen restores the current task without an entrance.

### Separate the light layers

In a writing tool, wrap the glow around a single measured outline. Give it a broad falloff with thin local reflections. Let the brightest glint settle first, withdraw the activation diamonds completely, then fade the soft spill. During sustained typing keep the text area quiet. Pause caret-following effects during IME composition. Replay only for a new activation. Check the final frames with a taller field. Extend the moving glow far enough to fade inside its own layer before clipping to the fixed shape.

In the [sound mixer](../assets/guide/index.html#18-soundscape), slow environmental folds can persist while the player is paused. A voice meter belongs to playback and must stop. Test the two signals independently. Pick lifetimes that suit the task. Long reading, side-by-side comparison and an immersive scene place different demands on attention.

For example, on an audio export button a short inward glow can acknowledge the click. Show “Preparing export” until the encoder supplies progress. Then let the measured value own the indicator. On success replace the moving edge with “Open folder”. On failure keep the mix settings and show “Retry”. Reduced motion can use the same labels with an immediate change of state.

## Choose the lightest suitable technique

| Visual need | Starting point | Verification |
| --- | --- | --- |
| One soft mic halo, an inset wash, or a color ramp across text | A CSS gradient on a pseudo-element behind a real control, or the platform's layer equivalent | Switch it off and verify that all actions and labels still work. |
| An outline travelling evenly around a pill or custom icon | An SVG path with a moving stroke segment and a separate glow, or a native vector path | Check the speed at both joins, including the first and last displayed frame. |
| A surface with individually varying mark size, spacing, hue and displacement | A batched Canvas 2D layer, a native drawing surface, or a shader when measurements justify it | Compare the darkest gap, largest marks and crest direction as well as the bounding box. |
| A full-viewport field | Start with a static gradient and a reduced-resolution procedural pass | Check input responsiveness, resize, layer memory, background activity and a lost rendering context on target devices. |

Keep decorative layers out of hit testing. Pause offscreen and in hidden tabs. Use elapsed time, freeze during a pause and resume without catching up. The example samples ongoing light at up to 30 Hz after the entrance. Choose a rate from measurements on the target device. Browser callback intervals alone do not measure energy use, GPU load or input latency.

## Reading order and duration

Keep the subject recognizable through a change in action. The example starts with an unfamiliar sky, progresses from a word to a spoken question and a gesture on the image, then finds a booking in the inbox. An equivalent flow for an audio editor could start with a transient on a waveform, select a range, audition the repair and end on a comparison with the original. A visual effect earns its place when the reader can tell which event it communicates.

The reference and the browser have different clocks. The film reaches a cyan Generating pose around F782 and quickly hands attention to the rim. The page stretches F779–785 over 1.5 seconds so the blue fill keeps moving. Soften the leading edge of the fill and its transparency together. Track the narrower bright crest as it turns the corner. Draw the label and badges in focus. A fixed glow leaves a duplicate edge after the light has moved. The optional wash during a long preview repeats without a second tap. In a real product, update service badges from actual activity. Stop waiting cues on completion, cancellation and failure.

For speech, compare F1794, F1807, F1829 and F1852. Read from right to left across 26 positions. Quiet dots widen into four short dashes before the vertical strokes. The tallest active columns move from 21 to 18 to 14 to 9, counting from zero. The local sample has a synthetic tail to bridge to silence. For real audio, replace the envelope with measurements. Keep stop and send accessible throughout.

For a drag, place light by distance along the path. Sampling per input event makes a slow drag brighter than a fast one. Give the leading contact a local lilac glow and orient it along the tangent. Preserve the final bounds independently of the animation. [Interaction geometry](../assets/interaction.js) implements these calculations with coordinates relative to the image.

## Let the user take over

- Use one renderer for the opening still and the moving edge. Freeze its phase while the opening owns the screen. Accelerate from the displayed position. When a second action starts early, carry over the current opacity and position before fading the first cue.
- For the voice example, `Interaction.voicePoint` measures distance along every straight and rounded corner. `voiceRim` follows it. Test the join after a complete lap at two aspect ratios. The page extends the short film shot into a loop during listening and a single turn on send. End the motion when listening or sending ends.
- Let input, scrolling or Escape end a guided sequence. Cancel pending example actions, keep the user's draft and leave focus on the selected control. Skip autoplay on a deep link or with reduced motion. Let the user replay the opening separately.
- Make the next view reflect the action. A changed departure time moves the clock hands and changes the itinerary. `photoSelection` maps a drawn polygon to five regions specific to the example image. The selected subject also determines the Live preview. For arbitrary images, use an actual selection or recognition service and account for uncertainty. Disclose any simulated voice, mailbox, recognition or reply.

## Verification for close studies

Use an authorized local source. Determine the actual frame rate and time origin before sampling. Compare every frame in each chosen interval at source resolution. Record crop center, scale, frame number and any camera cuts. Inspect start, crest, largest errors, handoff and rest side by side. Use an absolute channel difference on equal crops to locate changes. A dark background can hide mismatches, so also inspect a foreground mask and the position of text and highlights. A numeric difference alone cannot establish a match. Keep comparison footage separate from public demos.

For a procedural reference, load [energy.js](../assets/energy.js), [material-glyphs.js](../assets/material-glyphs.js), [marks.js](../assets/marks.js), [interaction.js](../assets/interaction.js) and [surfaces.js](../assets/surfaces.js) in that order. Translate a saved 2D context to the subject center, draw e.g. `Surfaces.clock(ctx, 1169)`, then restore it. Local Material Symbols use the [included license](../assets/MATERIAL-LICENSE.txt). These drawings contain simulated labels. In production put text, focus, progress and interactive controls in the host UI. Preserve a local comparison when changing fonts or renderer.
