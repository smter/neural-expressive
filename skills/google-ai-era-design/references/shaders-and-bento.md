# Product surfaces, selection and atmospheric light

## One active control · F455–835

![Dark control constellation](../assets/05-constellation.png)

Carry a circle from the orbit through the green, red, blue and yellow groups. In the grid, delay the corner-radius change across neighboring cells. At F643 switch to a dark field. A star, a mic and a generating control each take the central highlight in turn. These are separate objects. Carry the blue fill through F782, contract the moving crest around F786 and let a narrower rim take over as the body darkens. The badge change has its own timing. Keep the rest of the controls quiet and readable.

For actual tools, map the sequence to focus, recording and processing. Keep hit targets stationary. Give hover and keyboard focus equivalent visibility. Use an explicit active ID. On narrow screens reflow the controls and derive the pulse origin from current bounds. A manual control for intensity needs arrow keys, Home, End and an exposed value matching the drawn position.

## Images and shared lower edges · F995–1283

Preserve the subject's center and rounded window as the aspect ratio changes. Establish the next dominant color before its detail. The red wash lasts F1026–1027 and the violet one F1059–1060. In a production gallery, use the image's placeholder color until decode and skip rapid flashes. Keep the previous image or show a labeled retry on failure.

From F1119 the button, round watch, list and map share a blue lower rim. Draw a short gradient clipped to each object's own outline. Vary thickness with control height. Mask upper and side edges. Test on a circle and a wide capsule, then place them next to each other. The gaps should stay dark. There is no shared backdrop glow between components.

## Composer and subject continuity · F1668–2046

![Three selections with results and the follow-up view](../assets/04-products-bento.png)

Keep the Search text still as attention moves to AI Mode. Compare the opening in the lens and the large spark on its upper right. Let the colored reflection fade before it completes the circumference. Expand a pill into a composer, focus the input and return focus to the opener on collapse. Reserve space for the close and submit actions. The voice sequence follows [energy and cadence](energy-and-cadence.md).

The aurora travels from a tilted image through a post into selection, results and Live. Keep one subject landmark visible through changes of scale. In a real search tool, preserve the crop and selection when opening results.

1. Separate the image, transparent gesture layer and persistent bounds. Map client coordinates to canvas pixels. Cancel autoplay before capturing a pointer. Avoid intercepting normal scrolling outside the drawing surface.
2. In the F1884 example, draw a white lead counterclockwise from the right. On a user gesture follow their actual direction. Transform its extrema into percentages at release. Keep the corners inside the viewport, with an equivalent keyboard action for the example.
3. At F1915 hold white corners on the rectangular region while the trail clears. A subtle colored halo is an optional enhancement. Cancel outstanding clear timers and animation frames on a new selection. Remove the trail on cancellation. Under reduced motion reveal the complete selection directly.

## Optional Borealis experiment

![Horizon, crescent and dome in the demo](../assets/03-borealis-dome.png)

The shader extends the conversational metaphor. It is independent of the edited aurora scene. Use only if the product needs a larger atmospheric surface. Drive the effect with one mode and one time uniform. The fragment body below expects `vUv`, `uRes`, `uMouse`, `uMode` and `uTime` in a WebGL 1 style shader. Assign a precision and declare the uniforms in the host. Use increasing `smoothstep` edges, a signed distance for the inside and a small static dither for shallow ramps.

```glsl
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 aspect = vec2(uRes.x / max(uRes.y, 1.0), 1.0);
  vec2 p = (vUv - 0.5) * aspect;
  vec2 m = (uMouse - 0.5) * 0.18;
  float t = uTime;

  float dHorizon  = p.y - (-0.06 + p.x * (sin(t*0.55)*0.045 + m.x*0.14) + sin(p.x*2.1 + t*0.85)*0.018 + m.y*0.15);
  float dCrescent = length(p - vec2(-0.46 + sin(t*0.45)*0.08 + m.x*0.35, -0.46 + cos(t*0.4)*0.05 + m.y*0.25)) - 0.84;
  float dDome     = sdRoundBox(p - vec2(m.x*0.28, -0.62 + sin(t*0.65)*0.045 + m.y*0.18), vec2(0.86, 0.78), 0.44);

  float d = mix(mix(dHorizon, dCrescent, smoothstep(0.0, 1.0, clamp(uMode, 0.0, 1.0))),
                dDome, smoothstep(0.0, 1.0, clamp(uMode - 1.0, 0.0, 1.0)));

  vec3 deepNavy = vec3(0.094, 0.161, 0.412);
  vec3 skyCore  = vec3(0.671, 0.769, 0.957);
  vec3 midBlue  = vec3(0.494, 0.678, 0.996);
  vec3 periwink = vec3(0.620, 0.592, 0.996);
  vec3 rimGlow  = vec3(0.855, 0.906, 1.000);

  float outerHalo = exp(-max(d, 0.0) * 9.5) * 0.75 + exp(-max(d, 0.0) * 2.8) * 0.18;
  float edgeRim   = exp(-abs(d) * 32.0);
  float inside    = 1.0 - smoothstep(-0.015, 0.015, d);
  float depthGrad = clamp(-d * 1.65, 0.0, 1.0);
  vec3 bodyCol    = mix(mix(periwink, midBlue, smoothstep(0.0, 0.55, depthGrad)), skyCore, smoothstep(0.28, 0.92, depthGrad));

  vec3 col = deepNavy + mix(periwink, rimGlow, 0.48) * outerHalo * (1.0 - inside * 0.6);
  col = mix(col, bodyCol + rimGlow * edgeRim * 0.32, inside) + rimGlow * edgeRim * 0.24;
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
```

Link a horizon to listening or receding, a crescent to processing and a dome to answering. Keep the mode label and active controls synchronized. Check shader compilation and linking. Fall back to a static CSS gradient if the context is absent or lost. Cap backing-store resolution where needed, stop work outside the viewport and show a stable pose for reduced motion. Measure performance on the target device before making any frame-rate claim.
