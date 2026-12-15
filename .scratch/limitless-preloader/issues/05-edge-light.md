# Light along the lower edge and up the sides

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by: 04

Implement the third step of the agreed v42 review sequence in the preloader. Reconstruct how the light splits, turns at the corners and recedes up the flanks. Keep the accepted diamond layer and timing intact. Preserve a clean comparison with the edge layer hidden. Verify against F131–165. The central afterglow and the falling spark are later steps.

## Answer
The preloader adds a separate edge field after drawing the diamonds. Five colored pools split along the floor and two blue bands turn at the corners. The leading edge and tail rise on different tracks. The initial split starts around F132, the corners turn at F136, blue reaches mid-height at F138 and the side light clears at F149. The dim floor remains. The Edges control affects only this field.

## Closing note
Completed step 03 of the local study. All 16 tests pass. Headless Edge with WebGL2, with the 2D fallback and in the offline build reproduced all 35 prior frames pixel for pixel with Edges disabled. Verified stepping, looping, reduced motion and widths down to 320 px. The colors and widths of the bands approximate the film. No reference media in Git. Leave the central afterglow to step 04.
