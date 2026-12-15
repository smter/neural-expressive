# Designing around the action

Maggie Zhang’s [Google in the AI Era](https://design.google/library/google-ai-era-visual-identity) explains the design intent. The shot log records what could be observed in the supplied videos. The design choices and examples here are an independent application of those ideas. Google has not published these prototype values as a token set.

## Reading the essay

| Question | Reading of the essay | Practical decision for the new product |
| --- | --- | --- |
| How much of the screen should react? | An occasional assistant should leave a tool’s content in charge. In a dialogue, the assistant can be the main focus. | In a document, light the selection or insertion point. In a conversation, remove redundant containers and reserve a broad quiet area for a response. Return to a steady surface when people read. |
| Who is acting? | Motion conveys conversational turn-taking and helps a person understand an invisible operation. | Give capture, processing, response and rest distinct shapes or positions as well as labels. Let each finish when its own event ends. |
| How should light change the color? | Bright accents can move into a neighboring hue. Intersections can introduce a distinct third color. | Pick a base, brighter neighbor and contact hue on the actual background. Compare against a white tint. Confine the third hue to the overlap. Remove it on separation. |
| What identifies this tool? | A dominant color and recognizable silhouette help distinguish related tools. Icon details can arise from shapes meeting. | Start in one color at icon size. Preserve counters and cuts. Use a limited accent per tool. Try a check or fold that appears at contact and remains intelligible after motion stops. |
| What remains familiar? | Typography, wordmark and related contours provide continuity as surfaces change. | Keep the host’s name, reading hierarchy and optical alignment stable. Echo the device curve in large surfaces, with tighter corners for nested objects. Test the identity at rest, in monochrome and at a small size. |

## Translate the observations into a working screen

Draw the result with the light switched off. A person reviewing a long recording might select a phrase, request a transcript, correct a name and export the corrected passage. Check the name in the export and one unchanged neighboring line. Work backward to the moment that needs guidance.

Read these rows per operation. A saved result, ongoing review and a decision can share a screen. [Follow a handoff](product-workflows.md) when a single label would hide a fact.

| State | What to show | When to leave |
| --- | --- | --- |
| Ready | A legible action and a real example of the object. Let negative space indicate where attention belongs. | First meaningful input, even during an entrance. |
| Editing | Keep the native caret, selection and text clear. Move a small reflection or a shallow fold near the change. | Pause the fold on quiet. Preserve the draft on blur. |
| Listening or playing | Show an interruptible signal at the source. Use measured levels when possible and distinguish sample data. | Stop, end of media or loss of permission. Retire the signal promptly. |
| Working | Put a small moving highlight on the control that owns the request. Keep cancel available. | The current request resolves, fails or is superseded. A slow response can repeat only its waiting portion. |
| Awaiting a decision | Hold the blocked cue. Show the target, consequence and available choices. | A decision, withdrawal or expiration resolves the prompt. Resume only if work actually restarts. |
| Result | Let the actual content occupy the high-contrast region. Offer a concrete next action. | Keep it steady for inspection until the user acts. |
| Failure | Retain the work, explain what can be retried and offer the previous input method. | Retry starts a new request. Invalidate pending callbacks from the previous one. |

## Diagnose the visible failure

- **An empty spot looks clickable.** A round patch inside a field can read as a second button. Spread its light along the field’s contour, reserve tight highlights for that edge and remove any competing center. Try pointing to the actual actions with the labels covered.
- **A revision loses its target.** [Anchor the change](interaction-and-agency.md) to an object and version. Keep that identity visible during comparison. Keep production controls outside the [authored work](layout-and-reading.md#protect-the-work-itself).
- **A colored border looks pasted on.** Study [the blue sequence](../assets/12-generation.png). The soft end changes the silhouette of the fill itself. Blend a softened copy and the original with complementary masks in premultiplied alpha. A fixed bloom behind a fully opaque cap leaves a hard inner cut. Reduce the blur as the crest leaves, and keep text above both layers.
- **The first movement jumps.** Use the same path, origin, color stops, opacity and bounds for the still and the first moving frame. Freeze its clock before release. Move a short segment all the way around an outline if the action repeats. The segment’s length and travel distance are independent.
- **A field looks like wallpaper.** In [the prompt](../assets/01-hero-prompt.png), distant marks almost vanish. Stagger rows, fold both axes, vary diameter and opacity together and preserve black channels. Leave a controlled quiet area behind the label. In [the opening](../assets/11-opening.png), the strongest ridges travel up the sides. These are different spatial effects.
- **Everything is animated, yet nothing has happened.** Follow a changed value into the next screen, as in [the edited itinerary](../assets/17-outcome.png). Give every visible action feedback and a persistent consequence. Remove auxiliary controls that have no effect. Test again after interrupting the first pass.
- **A phone looks like a shrunken poster.** Use realistic text, status areas, reachable primary actions and enough room for the keyboard. Measure the inner viewport. Resize the field to preserve mark size and openings. At narrow widths stack the introduction and usable device. Keep explanatory text outside the screen unless the app itself needs it.

## Another product, from a sentence to a saved mix

[Follow four moments in a sound mixer](../assets/18-soundscape.png). The user asks for a night train, light rain and piano. A local keyword matcher chooses three separate sounds. The system synthesizes them on the device. A slow fold drifts behind the device even with playback paused. The active input has a smaller, independent fold. During mixing the input turns blue and a spark rises to the moon in the next scene. Its destination depends on the artwork. Cancel midway and the draft returns. On playback a small meter follows the output while the sliders stay still. Each track has its own icon, name and color. Test mute and pause by measuring the output as well as watching the meter.

Turn rain to 30%, save the mix, switch scenes and reopen the library. The saved row should report the same value. Try this with **one saved item**. A short sheet can put that row exactly where a persistent composer sits. Move the inactive controls and their light behind the sheet, take them out of the focus order and verify the first row by sight, pointer, touch and keyboard. Return focus on close. Apply this check to other fixed controls such as toolbars and media players.

Now let creation succeed but playback fail. Check that the error and retry survive the success message. [Exercise the mixed outcome](product-review.md#walk-one-change-through-the-interface) before relying on the happy path.

## A small visual budget

Choose a single strong color family for the scene, reserve the rarest bright hue for the important change, and use generous neutral space. A full spectrum is useful for a short transition with an intentional direction. A folded field can be quiet while the waveform moves. A glowing control can retire as the result appears. For multilingual work inspect punctuation, line breaks, baselines, digits and truncation with the actual font stack. Keep action names specific to the user’s task. Remove references to studies, film timings and design terminology from customer-facing copy.
