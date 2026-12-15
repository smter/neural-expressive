# Test small diamond marks from the original Sizzle film

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by: 03

Inspect the v32 source at native resolution. Change only the point silhouette in the preloader. Preserve the accepted v42 paths and keep a way to compare the original round treatment at the same frame.

## Answer
At F938, F962 and F985 of Sizzle v32, the marks have upright tips and shallow concave sides. The preloader defaults to a quadratic diamond with a control point at a quarter of its radius. The two renderers integrate the shape over each pixel. Its total light matches the old Gaussian before quantization. The shape button switches back to the original soft circles without seeking.

## Closing note
Completed the comparison in the demo only. All 14 tests passed. The position and lighting buffers matched the prior implementation at 273 sample times. The three bands still peak at F135, F138 and F141. Checked WebGL2 and 2D in headless Edge, including offline and reduced motion. Across all 35 frames the paths differed by at most one RGB level. The v32 crops and local previews remain outside Git.
