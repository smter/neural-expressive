# Icons and identity

## Begin with the silhouette

Put adjacent tools side by side at their smallest intended size. Choose a detail for each that survives a glance, such as a broken ring, a cut in a feather or a folded corner. Align apparent weight, corner softness and stroke endings across the family. Vary the outer silhouettes. Keep approved product marks intact.

![Seventeen marks in original color, grayscale and solid ink, with enlarged details](../assets/08-icons-bento.png)

The [17 drawings](../assets/marks.js) share a 100-unit optical box. Compare three views of the same resting pose over the same background.

- **Original** shows the dominant hue of each tool. Choose a brighter partner and the intermediate hue by eye. Inspect blue turning toward cyan or violet and red toward warm pink. Save white for a detail that needs clear contrast. A platform identity may carry a wider palette.
- **Grayscale** preserves the light and dark values. Look for a white symbol disappearing into a highlight. Move or narrow the highlight first.
- **Silhouette** merges all painted shapes into one ink, including white symbols. Preserve actual transparency. Isolate the artwork before flattening it. Check the hole in the pin against the printed date. This diagnoses dependence on interior detail. If single-color delivery is needed, cut an essential ridge or symbol out of a dedicated version and test it again.

## Give the light a source

The [essay principles](design-principles.md) describe bright hue partners, distinctive outlines and a new color where surfaces meet. These are practical ways to apply those ideas to original artwork. Pick the simplest treatment that explains the object. A repeated pale upper-left corner can make an entire set look lit by an unrelated external lamp.

![Audio clips, lamp, pencil, sound level and bookmark](../assets/icon-sources.svg)

Read the [editable SVG](../assets/icon-sources.svg) from left to right. The examples share a 100-unit grid. Each example places the accent differently.

| Source | Draw | Check |
| --- | --- | --- |
| Overlap | Let the back sheet reveal a third hue inside the front sheet. | Its straight edge turns where the hidden corner turns. |
| Emitter | Center a short radial falloff on the sun or filament. | Move the source and the brightest point together. |
| Action | Concentrate the accent where a pen touches paper or a tick exits a ring. | One gesture reveals the detail and leaves a complete still mark. |
| Shared band | Clip a single warm stripe to the whole waveform. Vary bar heights in the clip while the gradient stays in group coordinates. | The stripe crosses the bars at one height. Five bright caps would suggest five separate lights. |
| Solid shape | Keep a strong single path in the host's ink. | A plain control stays legible beside more expressive tools. |

## Trace the hidden corner

[Move the audio clips](../assets/guide/index.html#20-icon-anatomy). Compare the small proofs at 18, 29 and 33 CSS pixels. These are example sizes. Use the target product’s actual dimensions for delivery.

![Compare a fixed ramp with a shaped contact, then separate both sheets](../assets/20-icon-anatomy.png)

Hide the foreground symbol. Can you trace the hidden corner of the back sheet from the color inside the front one? A horizontal ramp across the front often lights its entire left edge even where the back sheet ended halfway down.

1. Offset the two shapes so a side and the lower edge of the rear sheet both end inside the front. Leave enough front color beyond them for the transition to finish.
2. Draw the rear sheet and the opaque front face. Reuse the **exact** rear outline as a third, independently colored layer. Keep the rear and this copy on one transform. Use the front geometry for its clip. Give repeated SVG instances distinct IDs.
3. Soften **only the copy**, leave enough filter space for the feather, then clip the result with the sharp front. Reversing the order can leak color around the outer silhouette. In a raster renderer, soften an isolated layer and apply the front mask last.
4. Paint the foreground symbol last. Move it with its face and clip. Keep part of the turn visible around it. A single-axis color ramp works because the shape already supplies both edges.

Keep holes in the visible artwork. When a solid face hides a perforation completely, blurring the perforated copy can produce a stray dark spot inside the glow. Try a solid duplicate with the same outer contour for the diffuse light alone. Preserve any intentional cutouts in the front mask and the visible part of the rear sheet.

The [live drawing](../assets/guide/index.html#20-icon-anatomy) reuses `#rear` for both the visible sheet and the filtered copy. The [controls](../assets/guide/anatomy.js) update that shared geometry. The dashed guide belongs only to the enlarged view.

The coverage is `front alpha × softened rear light mask`. Color is a separate choice. A hard contact uses [the unsoftened intersection](color-and-optics.md). For a soft edge the falloff can cross the rear contour slightly. Test full separation beyond its reach. Leftover light there usually means an unmasked gradient or a drifting copy.

## Inspect the delivered size

- **Family.** Hide labels briefly and compare the three views at the intended size. A small toolbar, sidebar and photo badge may need different optical drawings. Preserve the primary contour, characteristic angle, negative space and wordmark. Simplify fine textures and open counters before increasing contrast. Keep control hit areas independent of artwork size.
- **Balance.** Try a few positions at the same width. Two matching circles can read as eyes. Try offsetting two equal reels vertically before changing their diameters. Check that each visible hole reads cleanly instead of peeking over the body by a fraction of a pixel. Leave room for the lens and judge the complete silhouette against the wordmark. Fit the offsets to this composition.
- **Background.** Compare light, dark and high-contrast image crops. Move a busy edge across the key cutout. If a pointer breaks apart, try a quieter placement or a local backing behind the whole mark. Keep the opening transparent.
- **Movement.** Shift the rear sheet along each axis, then diagonally. Freeze at closest contact, maximum separation and return. Inspect corners, clipping and the letter or glyph. Derive light from the moving shapes every frame.
- **Operation.** Preview one identifying gesture on focus or hover when useful. With reduced motion and on touch, keep the complete resting icon and the same action. Verify the control name, visible focus and activation without hover.

## Match the host controls

Start with an approved icon for the intended service and size. Compare the contour, internal openings and alignment in a single color before adding light. A generic conversation symbol can have square corners where the intended mark uses two overlapping rounded bubbles. On the phone dock, inspect the separated handset, the three clear seams around the browser center and the indicator beside the lens. Treat these as specific identity details. Preserve the host product’s own geometry when transferring the animation.

For an HTML button, the [included Rounded paths](../assets/material-glyphs.js) include `close` and `arrow_upward` from the editable search example. Set the path's `d` to `MaterialGlyphs.paths.close` or `MaterialGlyphs.paths.arrow_upward` with SVG `viewBox="0 -960 960 960"` and `fill="currentColor"`. Keep its own accessible name on the button. For Canvas use `MaterialGlyphs.draw(ctx, name, centerX, centerY, size, color)`. Include the [Apache license](../assets/MATERIAL-LICENSE.txt) when redistributing these symbols. If the host already uses a matching set, inherit that set and verify stroke, counter and alignment beside the text.

## Release one defining detail · F2525–2572

Trace the Chat smile twice. The macro uses a rounded leading tip with concentrated light and a decelerating right end. At F2542 cut to the full icon with a partially drawn smile. It starts at about 64% of its final white span. Narrow the cyan band into the overlap, settle the green layers and remove the hot spot. Compare F2525, F2529, F2541, F2542, F2547 and F2565 in [the player](../assets/studies/index.html#F2525).

For another product use the same staging on a fold, underline, check or filament. Use a normalized SVG `pathLength="1"`, `stroke-dasharray="1"` and animate `stroke-dashoffset` toward zero. Horizontally measured spans do not map linearly to arc length. For exact timing, sample positions along the actual path, find the nearest point for each measured horizontal span, and drive a separate tip at that location. A direct click can replay the gesture. The resting icon must already communicate its action.

## Maintain the optical axis · F2573–2779

The demo holds each mark for 1.4 seconds in its automatic cycle. In the film the initial Cloud holds 15 frames. Gmail, Maps, Drive, Gemini, Docs, Home, Calendar and Sheets hold 33, 26, 19, 13, 11, 10, 8 and 7 frames. Then 13 five-frame cuts end at F2779. Consult [the cue index](../assets/studies/score.js) for order. Keep the center still while changing outer dimensions. Compare the round hole of a pin with the triangular hole of a drive. Use this rhythm in an opt-in reel. Keep navigation targets still and avoid automatic rapid cuts in a working product.

## Resolve an identity · F262–454 and F2780–3000

Start close enough to see the arc and crossbar as color surfaces. Cut to the whole glyph and hold its center. Follow [color and optics](color-and-optics.md) for the closure. At the end, reverse the scale direction. The G contracts by roughly 11% while color returns inside the path. Stop on the mark. The film cuts to black at F2940. The demo keeps the final mark available for interaction, with a small optional pointer-driven hue offset that resets on exit.

![The settling mark and the two-scale smile](../assets/10-fluid-gradient-g.png)

## Type and optical guides

![Type comparison and approximate guides](../assets/09-wordmark-xray.png)

The timeline is an extra typography study with substitute fonts. It is not evidence of the original font files or of a historical sequence in the film. For a product, inherit the installed type scale, test long strings and non-Latin text, and avoid synthetic logo typography. Align measurement guides to rendered bounds after fonts load and on resize. If you estimate cap height, x-height or baseline from line boxes, label those guides approximate. Shorten guide labels on narrow screens and keep descenders clear. Cancel autoplay and pending swaps when the user selects a different master.
