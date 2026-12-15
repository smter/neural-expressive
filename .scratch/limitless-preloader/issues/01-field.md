# Reconstruct the F138 dot surface as a still

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by:

Procedural only. Fit the spacing, falloff and curved rows, then check the same three 160 × 160 patches with the v42 peak detector. Make this inspectable from index.html without blocking the main demo.

## Answer
The standing dot surface is available at index.html#preloader and from the hero. F138 rendered samples have 145, 167 and 202 visible peaks vs 144, 167 and 202 in the original. Median pixel distances agree to two decimals. WebGL and Canvas 2D differ by at most one channel level in Edge. Shape is approximate, with residual differences at the outer bends.

## Closing note
Verified the static surface, two lighting states, narrow viewports, keyboard exit and demo interaction. No media was added to the repository. Future motion is outside this ticket.
