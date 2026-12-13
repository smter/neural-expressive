# WebGL2 Borealis Shader & Product Bentos

Reference implementations for the ambient **WebGL2 Borealis** shader, the 6-tile light **Products Bento**, interactive **Circle to Search**, and the dark **Kinetic Energy Constellation**.

![WebGL2 Borealis Luminous Dome](../assets/03-borealis-dome.png)

## Case 6 — Real-Time WebGL2 Borealis Shader

Use a full-quad GLSL fragment shader blending three signed-distance shapes (`dHorizon`, `dCrescent`, `dDome`) via a smoothed uniform `uMode` (`0 → 2`) over deep navy `#182969`. Add a Fresnel-like optical rim (`exp(-abs(d) * 32.0)`), soft outer halo (`exp(-max(d, 0.0) * 9.5)`), and **1-LSB filmic noise dithering** to eliminate 8-bit gradient banding:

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
  float inside    = smoothstep(0.015, -0.015, d);
  float depthGrad = clamp(-d * 1.65, 0.0, 1.0);
  vec3 bodyCol    = mix(mix(periwink, midBlue, smoothstep(0.0, 0.55, depthGrad)), skyCore, smoothstep(0.28, 0.92, depthGrad));

  vec3 col = deepNavy + mix(periwink, rimGlow, 0.48) * outerHalo * (1.0 - inside * 0.6);
  col = mix(col, bodyCol + rimGlow * edgeRim * 0.32, inside) + rimGlow * edgeRim * 0.24;
  col += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
```

Sync `borealisTargetMode` to the conversational cadence tabs (`0` Listening/Receding, `1` Thinking, `2` Responding) so shader geometry and UI cards breathe as one system.

---

![Light Products Bento — AI Mode, Gemini Phone & Circle to Search](../assets/04-products-bento.png)

## Case 7 — AI Mode Pill ↔ Expanded Composer Morph

- **Collapsed pill**: Wrap `.aimode-face` over a blurred rotating 4-color conic glow (`inset: -4px; filter: blur(10px)`). On hover, raise opacity `0.48 → 0.95` and scale `1.05` with `--ease-spring`.
- **Expanded state (`data-expanded="true"`)**: Swap to a white `24px`-radius composer with `popIn` spring scale (`0.88 → 1`) while shifting the tile’s bottom radial ambient wash from sky-periwinkle to rose-periwinkle (`rgba(169,168,255,0.56)` + `rgba(255,160,214,0.62)`).

## Case 8 — Interactive Circle to Search Lasso & 4-Color Viewfinder

Layer two `<canvas>` elements inside a mobile viewport: an animated procedural aurora scene underneath and a `touch-action: none` pointer-drawing canvas on top.

1. Capture pointer points on `pointerdown` / `pointermove` and stroke a glowing gradient path (`#79c8ff → #3186ff → #a9a8ff → #01f09b`, `shadowBlur = 16`).
2. On `pointerup`, compute the trail’s `[minX, maxX, minY, maxY]`, clamp percentages inside the viewport, and spring-lock `.cts-finder` onto that bounding box.
3. Surround the 4 white rounded corner brackets with a masked 4-color conic glow ring:

```css
.cts-finder-glow {
  position: absolute; inset: -6px; border-radius: 22px; padding: 5px;
  background: conic-gradient(from var(--ai-angle), #fc423f 0deg, #fec802 85deg, #01af57 175deg, #3186ff 270deg, #fc423f 360deg);
  filter: blur(12px); opacity: 0.72;
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  animation: spinAI 5s linear infinite;
}
```

---

![Dark Kinetic Energy Controls Constellation](../assets/05-constellation.png)

## Case 9 — Dark Kinetic Energy Constellation

- **M3 Pill Slider**: Build a `44px`-tall capsule track (`#17275c`) with a live fill bar (`#2b7cff → #4d95ff`) and vertical `4px` pill divider (`#9bc3ff`). Dragging updates `--energy-intensity` on `:root`, scaling the central Gemini orb’s `box-shadow` blur (`calc(70px * var(--energy-intensity))`) and stage radial wash in real time.
- **Concentric Energy Ripples**: Clicking the central orb or `Animate` button pushes `{ r: 46, alpha: 0.9 }` rings onto a full-stage `<canvas>`, expanding `r += 5.5` with `alpha *= 0.965`.
- **`Generating` Laser Pill**: Anchor a `4px` horizontal gradient bar (`transparent → #3186ff → #9fd4ff → #fff → #3186ff → transparent`) at `bottom: -2px` sweeping left-to-right under the capsule.
