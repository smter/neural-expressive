# Move the approved dot surface

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by: 01

Reconstruct the motion in the v42 F131–165 excerpt. Track the same dots throughout, preserve the accepted F138 pose, and support frame inspection with and without lighting. Keep the other preloader layers out of this study.

## Answer
A fixed lattice moves through the v42 F131–165 window. The crest advances and slows while the tangential shift bends the rows. Position and dot weights interpolate independently between source frames. The F138 WebGL rendering matches the approved still pixel for pixel in Edge. With the central strip masked, blue-channel detail peaks in the same thirds on F135, F138 and F141 for both the reference and the reconstruction. Local bends and the exact distribution of light remain approximate.

## Closing note
Verified both render paths, the returned F138 pose, slow playback, boundaries, loop, tab visibility, reduced motion, keyboard stepping, exit and narrow viewports. All eleven Node tests and the main demo interaction checks passed. Local comparison images and export scripts stay out of Git. Await visual feedback before working on any other layers.
