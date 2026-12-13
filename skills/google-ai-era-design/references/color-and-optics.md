# Hue-Shifting Colors & 1 + 1 = 3 Chromatic Optics

Reference implementations for **hue-shift** gradients, the continuous spectral wheel, and interactive **1+1=3** additive intersections.

![Hue-Shifted Vertical Pills & Continuous Spectral Ring](../assets/06-hue-shift-pills.png)

## Case 10 — Hue-Shifted Vertical Pills vs. Linear Ramps

Hold the core brand hue across the top 42% of the capsule, then rotate into its neighboring high-luminance hue across `68%–100%`:

```css
.v-pill-blue   { background: linear-gradient(180deg, #3186ff 0%, #3d8aff 42%, #7199ff 68%, #a9a8ff 100%); }
.v-pill-red    { background: linear-gradient(180deg, #fc423f 0%, #fc454a 42%, #ff5576 68%, #ff63a1 100%); }
.v-pill-yellow { background: linear-gradient(180deg, #fec802 0%, #fdc42a 42%, #ffbb9b 70%, #ffb6e8 100%); }
.v-pill-green  { background: linear-gradient(180deg, #01af57 0%, #0fb36c 42%, #45bfb8 70%, #79c8ff 100%); }
```

Pair a toggle (`data-cmode="hueshift"` vs `data-cmode="linear"`) so reviewers immediately see why straight white-interpolation (`#3186ff → #99c2ff`, `#fec802 → #fee792`) goes chalky while hue-shifting retains optical vibrancy.

## Case 11 — Continuous Spectral Ring & 12 Orbiting Droplets

Render a `34px`-stroke circular ring using `ctx.createConicGradient(0, 0, 0)` with smooth transitional bridge stops (`#3186ff → #978eff → #ff60a8 → #fc423f → #fec802 → #01af57 → #34c3e8 → #3186ff`). Orbit 12 sized droplets (`r = 6..11px`) at `0.72×` the ring’s angular speed; accelerate orbital speed on pointer hover and apply a decaying radial spring pulse (`rr = d.r + ringPulse * 14`) on click.

---

![Interactive 1+1=3 Chromatic Intersection Lab](../assets/07-one-plus-one-equals-three.png)

## Case 12 — Interactive Draggable `1 + 1 = 3` Intersection Lab

Physical alpha blending darkens overlapping colors. To achieve luminous **1+1=3** intersections at 60fps with zero WebGL overhead, duplicate the draggable `<circle>` inside a `<g clip-path="url(#clip-sq)">` clipped to the companion rounded square and fill the clipped duplicate with the unexpected third-hue radial gradient:

```html
<svg class="opo-svg" viewBox="0 0 220 180">
  <defs>
    <clipPath id="clip-sq-blue"><rect x="36" y="34" width="84" height="84" rx="18"/></clipPath>
    <radialGradient id="grad-c-blue" cx="35%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#3b97ff"/><stop offset="100%" stop-color="#005ef5"/>
    </radialGradient>
    <radialGradient id="grad-ix-blue" cx="55%" cy="55%" r="68%">
      <stop offset="0%" stop-color="#c9baff"/><stop offset="50%" stop-color="#8b88ff"/><stop offset="100%" stop-color="#5384ff"/>
    </radialGradient>
  </defs>
  <rect x="36" y="34" width="84" height="84" rx="18" fill="#b4e0ff"/>
  <circle class="opo-circ" cx="122" cy="100" r="48" fill="url(#grad-c-blue)"/>
  <g clip-path="url(#clip-sq-blue)">
    <circle class="opo-ix" cx="122" cy="100" r="48" fill="url(#grad-ix-blue)"/>
  </g>
</svg>
```

### Four authentic third-hue recipes

| Companion Square | Draggable Sphere | Clipped Intersection (`1+1=3`) |
| --- | --- | --- |
| Blush `#ffdbf0` | Red `#ff5364 → #f51e2c` | Neon Magenta `#ff94e1 → #ff52b8 → #ff3868` |
| Sky `#b4e0ff` | Blue `#3b97ff → #005ef5` | Luminous Violet `#c9baff → #8b88ff → #5384ff` |
| Yellow `#ffe600` | Amber `#ffd026 → #ff9900` | Rose Pink Bloom `#ffd4f7 → #ffa2ea → #ffbf80` |
| Mint `#aef5b7` | Green `#19c86d → #009444` | Electric Cyan `#96f2ff → #48d4ff → #17c694` |

Synchronize `cx`/`cy` on both `.opo-circ` and `.opo-ix` during `pointermove` (with `setPointerCapture`) and lerp toward `(92, 82)` for **Collide & Ignite** or `(160, 114)` for **Separate**.
