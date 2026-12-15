# Reading the film

Source material is the [Google Design essay](https://design.google/library/google-ai-era-visual-identity) and the supplied *Google in the AI Era* full v32 reel. The essay explains intent. The timings below describe that edit alone. Frame numbers start at zero, both ends inclusive, 1920 × 1080 at 60 fps. For example F390 is 6.5 seconds in. Distances are approximate screen measurements. A cut or a change in sharpness does not establish a specific shader, physics law or easing curve.

For the six-second *Limitless* v42 opening use the [separate 30 fps guide](opening.md). The [article interpretation](design-principles.md) explains which decisions transfer to new products.

## Shot log and design decisions

| Frames | What to check | Transfer to another product |
| --- | --- | --- |
| 0–261 | A low band enters from the lower right. F54 blue lead on the bottom, F81 left turn, F97 upper edge, F106 plus, F121–178 text focus, F248 right turn. | Reveal the affordance first. Move one short highlight and let it leave. Keep actual input editable immediately. |
| 262–383 | White cut to an arc, F292 bar, F323 complete G. Width grows from about 149 to 233 px by F380. | Choose a recognizable fragment, then restore the silhouette on a fixed center. |
| 384–454 | Soften the bar, F389 last open contour, F390 closed ring with a different color order, F407 first blue dot, F409 red, F439 recoil. | Use a cut under continuing expansion. Delay the second event by 17 frames. |
| 455–642 | Green, red, blue and yellow enter at F455/488/517/548, then F577 a grid. Round shapes square off in a traveling band before returning. | Carry a shape across a cut. Stagger neighboring controls spatially. |
| 643–835 | Star, mic and Generating occupy the brightest position in sequence. The fill is still spreading at F775. Near F782 the left edge diffuses. The dark body returns while a narrow reflection travels toward the right shoulder. | Dim sibling actions as the active one takes over. |
| 836–994 | Rising star hangs near 18% height around F862 and falls to 97% at F890. F891 phone, F930 isolated composer. F938 and F985 show curved rows of dark red to violet sparks. | Preserve the vertical axis. Distinguish approach, typing and rest. Save texture for a bounded state. |
| 995–1118 | Blue mountain, F1026–27 wash, red portrait, F1059–60 wash, lavender flowers. | Establish the next image's color just before detail. Preserve a common center. |
| 1119–1283 | Create, watch, list and a stepped group. The lower blue accent survives the scale changes. | Attach the light to the local bottom contour. Recompute it for each radius. |
| 1284–1414 | Two expansions, recoil, selective blur, F1350 stacked repeats. | Keyframe geometry separately from focus. Keep the opposite edge sharp. |
| 1415–1667 | Teal entry, task card, watch and a rotating flower, rounded square and four lobes. 15%, 28%, 54% near F1540, F1590, F1650. | Keep one hue for a continuous task. Use real progress or an explicit indeterminate state. |
| 1668–1854 | Search, AI Mode, light composer. F1757–64 repeats the opening path. F1785 stop, mic gone by F1789, F1790 waveform grows from the right as the border dims. | Transfer motion to the live signal. A stop action must actually stop listening. |
| 1855–2046 | Repeated aurora subject through photo, post, counterclockwise trail, F1915 rectangular selection, results, F1977 Live controls, F2003 image returns. | Preserve the selected content and turn a transient stroke into persistent bounds. |
| 2047–2524 | F2060–68 panel expansion, greeting, listening, F2232 right transcript, F2332 review, F2365 scan, F2399 left reply, F2462 room for citations. | Give each state a position and readable label. Make the response stable before revealing sources. |
| 2525–2572 | Rounded white tip slows. F2542 switches to the full Chat icon, resetting to about 64% of the stroke. Color recedes into the overlap. | Redraw the last portion after changing scale. End on the recognizable glyph. |
| 2573–2779 | Cloud, then holds of 33, 26, 19, 13, 11, 10, 8, 7 frames from Gmail through Sheets. Thirteen 5-frame holds start at F2715. | Lock the optical center and holes. In an interface keep tools visible long enough to choose. |
| 2780–3000 | G contracts from about 264 to 234 px. The bar moves through yellow, pink, violet and blue. Hold after F2840. F2940–3000 black. | Let color settle inside a stable path. End motion and preserve an actual rest. |

## Measurement checks

- **Field** — In a near-front patch the horizontal repeat is roughly 30 px. Alternate rows shift by half a repeat every ~16 px vertically. Larger four-point marks span about 23 px. These values change across the fabric. Inspect at native resolution and normal exposure, then temporarily lift shadows to check the voids.
- **Teal** — Approximate width × height at F1284, 1286, 1290, 1298, 1307, 1317, 1325, 1328 and 1349 are 220×220, 310×244, 546×312, 670×320, 708×332, 962×450, 872×409, 885×416 and 944×440. Across eight central scan lines the green-channel 33–172 transition is roughly 3/1 px on the left/right at F1317, 1/34 at F1328, 1/68 at F1349.
- **Chat** — Horizontal white span near F2525/27/29/35/41 is ~165/551/751/1037/1126 px. Full-icon spans are ~145/198/225 px at F2542/47/65. Stroke length and horizontal span differ.

## Prototype audit against the original six acts

| Act | Gap in the original prototype | Direction |
| --- | --- | --- |
| I · Prompt | A persistent conic outline and a rectangular radial diamond grid combined two different shots. | Separate perimeter travel and typing fabric. Cancel stale answers. |
| II · Cadence | All bars pulsed together. Timers skipped review and could replace a reset greeting. | Stage a directional handoff and cancellable transcript, work, response and sources. |
| III · Products | An atmospheric shader stood in for several content changes. A timed lasso could interfere with manual drawing. | Keep the shader as an experiment. Separate content continuity, control focus, selection and fallback. |
| IV · Color | The ring began fully populated. The color lab treated custom ramps as measured recipes. | Sequence closure and dot births. Specify a designed third color only at intersections. |
| V · Icons | Uniform ignition missed the stroke replay and accelerating cuts. | Compare negative space, local contact and the two scales. |
| VI · Identity | A type timeline and pointer response could suggest continuous animation in the film. | Label those explorations. Provide a repeatable contraction, hold and cut. |

The studies are procedural illustrations. They use schematic imagery and type. The cinematic edits, product interactions and experiments serve different purposes. Keep this distinction in a handoff. Do not treat the demo's fonts, logos, fabricated answers, hues, duration choices or easing curves as published Google specifications.
