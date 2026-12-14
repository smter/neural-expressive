---
name: google-ai-era-design
description: Build, adapt, or critique Google AI Era visual design and motion for a new product, prototype, or design system. Use for luminous prompts, dark spark textures, voice and agent states, selective focus, hue-shifted color, 1+1=3 overlaps, expressive controls, icons, identity reveals, and frame-based comparisons with the Google Design film. Includes portable Canvas examples and an offline study player.
---

# Google AI Era design

Make the current action visible. Start with the task and its quiet, completed state. Add light only where it helps someone locate an affordance, follow a change, or understand who is acting. When a result arrives, let the result take over.

## Choose the scope

1. Inspect the existing screen, brand, typography, theme, accessibility settings and actual state events. Identify the element the eye should follow. Preserve the user's content and product identity unless asked to study the reference itself.
2. For a utility such as an editor, confine the cue to the active selection, entry or action. For a conversation, remove redundant framing, keep the base neutral and allow a larger field while listening or processing. For an identity sequence, establish one stable anchor such as a center, opening, shared edge or stroke.
3. Write down the trigger, carrier, path, handoff, stopping condition and reduced-motion pose. For example, when dictation starts, transfer emphasis from the right rim to the waveform. When it stops, clear the live signal and leave the transcript. Do not delay audio or input to match a film cut.
4. Select one primary motion and a secondary effect only if it clarifies the handoff. Keep text, focus, stop and retry usable throughout. Use the host's working colors and type. The palette in this skill is a starting point for a reference study.

## Load only what the task needs

| Need | Read | Frames to inspect |
| --- | --- | --- |
| Adapting a component to real actions, looping, stopping, renderer choice | [Motion in products](references/motion-in-products.md) | Generating, phone, clock, list, mic, watch and itinerary, F763–1667 |
| Shot order, measurements, an audit or a close match | [Film evidence](references/film.md) | All 16 chapters, including cuts and holds |
| Prompt, spark field, voice, progress, Gmail, interruptions | [Energy and cadence](references/energy-and-cadence.md) | 54, 150, 938, 985, 1540, 1794, 2232–2466 |
| Content reveal, shared blue rim, small controls, selection, aurora | [Product surfaces](references/shaders-and-bento.md) | 577, 775, 1026, 1259, 1757, 1895, 1915 |
| Ramps, contact colors, orbit, elastic geometry or defocus | [Color and optics](references/color-and-optics.md) | 389–430, 1284–1350 |
| Tool family, silhouettes, two-scale smile, typography, finale | [Icons and identity](references/icons-and-identity.md) | 262–383, 2525–3000 |

Open [the offline player](assets/studies/index.html) directly in a browser to inspect a mechanism. Append `#F938` or enter a frame number. Its 133 cues describe one film edit. Illustrations are procedural interpretations. If an authorized local copy of the film is available, select it for comparison and pause on the same frame. Keep source footage local. Do not cite the player as proof of what the source shows.

## Implement in a new project

- **Static work** — Choose the meaningful instant, usually just before a handoff or at rest. Keep the silhouette, quiet areas, local change of hue and one sharp edge. Omit playback, grids and tutorial labels unless requested.
- **Interactive work** — Use semantic HTML or native controls with a decorative layer following their measured bounds. Feed real focus, recording, request, response, cancel and failure events into one state owner. Use a determinate percentage only when it is known. Make mock data obvious in a demo.
- **Motion work** — Set keyframes for geometry, color and focus separately. Allow a cut, a direction change or a still hold wherever the evidence calls for it. Use elapsed time. At 60 fps the delay from F390 to F407 is about 283 ms. Preserve the order when shortening for a product.
- **Reuse** — Copy [energy.js](assets/energy.js) if Canvas is suitable. It is a classic script with no dependencies. Use only the needed functions or port their geometry to the existing stack. [The scene renderer](assets/studies/scenes.js) and [the cue index](assets/studies/score.js) are optional study aids. Do not transplant the entire demo into a product.

## Verify the result

- Compare rest, entry, peak, transition and settled frames at the intended size. Check occupancy, color order, path direction, leading edge, negative space, local focus and what remains after motion stops. A similar palette alone is weak evidence.
- Try a long localized label, a narrow screen, keyboard navigation, pointer cancellation, quick repeat, reset during work, an error, reduced motion and a missing graphics context when applicable. Preserve text contrast and a non-color status. Stop hidden rendering and clear scheduled work when the component is removed.
- Report the source frames used, product-specific adaptations, checks actually run and any remaining mismatch. Keep measured facts, design interpretations and optional experiments distinct. Never imply official approval, exact assets, or a measured frame rate without supporting evidence.
