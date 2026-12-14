# How to study a motion handoff

These notes are for the next revision of the design skill. The measurements below belong to the first six seconds of the supplied *Limitless* v42 edit, 1920 × 1080 at 30 fps. Frame zero is the first sample. The *Sizzle* v32 studies use a different clock. Compare events by elapsed time and subject before borrowing a frame number.

## Pick the evidence for each movement

| Observable | How to check it | What v42 shows | What to carry into a new design |
| --- | --- | --- | --- |
| Reveal | Fix the final silhouette. Compare the focus at both ends and the brightness outside the mark separately. | Yellow appears at the left tip at F1. The halo peaks around F13. The outline closes around F20. Light continues to recede until about F50. | Give the visible area, focus and glow independent curves. Moving the entire mark would move the first resolved edge. |
| Anticipation | Measure the visible bounds and plot their center and span over time. | The mark holds near y = 540 through F78, lowers to 625 at F98 and contracts slightly. F99 reverses only a few pixels. | Preserve the pause and the slow reversal. Keep the centerline stable. Scale travel by available space. |
| Rotation | Track a colored tip through adjacent frames. Check the angle against all four edges while they are visible. | From F100 to F112 the blue tip turns clockwise by about 190°. The center nearly stops at the apex while rotation continues. | A symmetric outline alone loses a quarter-turn each time the arms trade places. Unwrap the angle before interpolating. Stop reporting exact angles once the tips dissolve. |
| Exposure | Compare the moving edge with the width of the interior highlight. | The jump covers about 95 px between F103 and F104 with a short blur. The fall develops a much longer vertical exposure from F122. | Keep shutter time independent of speed. Sample along the path so the color order survives. A uniform blur softens stationary edges as well. |
| Impact | Switch from bounding box to a weighted centroid once trails and the field overlap. | The white core reaches y ≈ 672, 841 and 918 at F130, F131 and F132. The first points appear at F131. The core is gone by F133 and a new arc lights at F134. | Let the receiving surface react before the emitter disappears. Use the intervening dark beat to separate the contact from the afterglow. |

## Preserve the response of the surface

1. Follow several rows on each side. The crests stand nearly upright on the flanks. The left foot moves outward earlier. A single radial displacement would pull both crests toward the center. Compare the field with uniform point size and intensity before tuning the light.
2. Measure the geometry and the light separately. In the bottom, middle and top thirds, the outer field has the most visible fine detail around F135, F138 and F141. The boundary bands have their own timing. The tiny concave diamonds are a deliberate borrowing from v32. The round option preserves the earlier study.
3. Check the afterglow at native scale and then magnified. The bright area sinks from y ≈ 401 to 540. As the wide field dims, a finer pattern follows the curved lower rim. Keep its phase continuous. Use separate controls for the emitter, the wide field and this local texture when diagnosing a mismatch.

## Translate this into a product

Start with the state change, the moving element and the surface that receives the emphasis. Keep one visual center of attention. For a short transition, preserve the order of those events and remove the long hold first. Use the host's own silhouette and palette. The six-second study is a reference for motion review. Product timing should follow readiness and user input. Provide a settled state for reduced motion and keep the primary action available.

When reviewing a new implementation, compare the event order at normal speed, then inspect the turn and contact at quarter speed. Scrub backwards and repeat a pose. A seek must reproduce the same pixels without depending on how many frames ran beforehand. Compare position, edge softness and texture separately. A close centroid match says little about the other two.

## A failed pass worth keeping in mind

In the first contact pass, fading the silhouette from F123 produced four round patches at F125–126. The center moved at about the right speed but the yellow tip and the concave edges disappeared early. Keeping a directional exposure of the rotating texture through F126, then reducing its contribution through F129, preserved the tips while the core formed. The small overlapping light sources fill in the remaining spill. Their centers, spreads and colors are fitted to this shot. Keep those values local to the shot.

To diagnose a similar problem, pause one or two frames before the main flash. Check whether the original shape is still legible, which tip leads and whether a gap remains between the light and the surface. Then compare those same frames with the diffuse light hidden. If the shape vanishes early, fix its exposure and lifetime before increasing brightness.

## Review the pause, the flash and the handoff independently

A silent viewing made the hold feel long and the dark beat around 4.43 s look like a missing frame. Inspect F132–134 at full width. The lower light keeps moving during the one frame when the core and the blue arc are both absent. That continuity is a reason to keep the beat in the study. A product loader can shorten the earlier hold when it is ready to continue.

The first descent was too white even after the center tracked correctly. Compare the area where **all three** channels exceed 225 in a native-size crop around the mark. At F125 it covered 384 pixels against 8 in the supplied source. Delaying the rise in exposure reduced it to 11. Accumulate the light before limiting the channels so the warmer and cooler sides remain distinguishable. Recheck several neighboring frames. This count is sensitive to compression and should only guide visual review.

## Reproduce the review

The [review checklist](../tests/README.md) gives the crops and thresholds. A native-size browser render on this pass gave the following checks against the supplied frames. Report values in film pixels, keeping the origin at the top left.

| Vertical measurement | Original | Code |
| --- | --- | --- |
| F98, outline center at the dip | 625 | 625 |
| F112, outline center at the apex | 130.5 | 131 |
| F130, weighted white core | 672.5 | 674.2 |
| F131, weighted white core | 840.8 | 841.2 |
| F132, weighted white core | 917.8 | 916.2 |

In both the film and the reconstruction, the largest whole-frame change is at F134. To repeat that test, shrink each image to 480 × 270 and count pixels with an absolute change above 12 in any RGB channel from the preceding image. A burst of changes alone does not imply a skipped frame. Compare the same interval of the reference and check whether the floor is still lit when the core disappears. The reconstruction has smoother color boundaries on the descent and a more regular field. These measurements describe timing and position only.

## Carry a light into a working control

The transition in [the demo](../index.html) is our design for the page. Its timing extends beyond the six-second source. The bright part of the last arc sits below the center of the bowl. Track that rim as it moves to the blue highlight on the real form. Flatten the light vertically while it spreads along the edge. Reveal the warm return around the left cap, then the plus sign, the hint and finally the rest of the page. Keeping one clock for the canvas and the CSS reveal lets pause, resume and skip affect both together.

Measure the destination from the live control. Here the blue highlight falls about a third of the way across its top edge. A different control may have a different focal point. Leave the underlying input in its final position and release it as soon as the canvas clears. On a phone, focusing the field expands it to make room for actions. Check alignment before focus, then test immediate typing as a separate interaction.

Scale the floor and sides to meet the actual viewport. Preserve the proportions of the moving mark and the arc separately. Our first portrait pass compressed the diamonds into vertical strokes. Sampling fewer columns along the same waves and keeping the stagger between rows preserves the open spaces. Compare a full-width impact and a narrow portrait impact to check both the sweep and each mark.
