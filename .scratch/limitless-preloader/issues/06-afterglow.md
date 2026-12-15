# Study the central blue afterglow and the illuminated lower rim

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by: 05

Measure the v42 afterglow through F179, the last frame inside the first six seconds. Reconstruct its arc, changing exposure, drift and local grain in code. Keep the accepted field and boundary light intact. Compare the new layer against the film at full size and close up. The preceding fall and final handoff are later studies.

## Answer
The central cyan arc brightens at F134 and reaches its white peak at F136–137. Its bright center settles near y = 540 by F150. The localized stipple and an outer reflection keep moving after the wider field fades. The demo loops F131–179, with an independent Glow button. Review the lower rim at F165 with the offline comparison. The rendering is procedural. Film frames appear only in the separate local comparison.

## Closing note
All 19 tests passed. In Edge, checked WebGL2, the 2D fallback, the offline build, reduced motion, looping and controls down to 320 px. At all 49 source frames the preview matches the respective renderer, and switching off Glow restores the prior 35 frames exactly. The luma centroid distance relative to the film for F134–179 was 0.99 px median and 1.76 px maximum at 1920 × 1080. The points remain slightly more regular than the film. Await visual review before starting the icon movement.
