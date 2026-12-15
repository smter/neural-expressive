# Give the left and right folds steeper flanks

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by: 02

Measure the sides of the v42 reference. Make two rising ridges read more vertically, reducing the impression of a single expanding ring. Keep the timing and accepted static pose as calibration points. Review with and without lighting, without adding the other preloader layers.

## Answer
The launch now uses two curved side profiles with different travel, slope and highlight paths. The lower rows compress nearly vertically before blending into the upper arc. The left fold continues along the edge. In five horizontal samples from y = 480 to 960 at F134, the horizontal spread of the brightest band on the right measured about 16 px in the reference, 232 px in the prior build, and 16 px in this build. This is an estimate from smoothed local contrast. Individual bends and the left foot are approximate. The three timing peaks still land on F135, F138 and F141. F138 matches the approved WebGL image byte for byte.

## Closing note
Verified the lit and unlit shapes, source and old-build comparisons, playback controls, reduced motion, mobile viewports, GL and CPU paths, the offline demo and the 7 s video. All 13 tests passed. No other opening layers or skill changes in this step.
