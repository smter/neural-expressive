# Color, contact and focus

## A palette for study

![White tints compared with neighboring hue ramps](../assets/06-hue-shift-pills.png)

As the surface brightens, shift toward another hue so the bright region carries information. Give a component a recognizable base and reserve its brightest accent for the active edge. Compare it with a tint at the same size and on the same background. The stops below come from this prototype. They are working examples, not a published token set. In a new brand, choose a neighboring or complementary accent with similar visual separation and check text contrast independently.

```css
.v-pill-blue   { background: linear-gradient(180deg, #3186ff 0%, #3d8aff 42%, #7199ff 68%, #a9a8ff 100%); }
.v-pill-red    { background: linear-gradient(180deg, #fc423f 0%, #fc454a 42%, #ff5576 68%, #ff63a1 100%); }
.v-pill-yellow { background: linear-gradient(180deg, #fec802 0%, #fdc42a 42%, #ffbb9b 70%, #ffb6e8 100%); }
.v-pill-green  { background: linear-gradient(180deg, #01af57 0%, #0fb36c 42%, #45bfb8 70%, #79c8ff 100%); }
```

## From the G to a spectral ring · F384–454

Keep the center fixed. The approximate width changes from 353 at F389 to 403 at F390 and 612 at F406. Defocus and withdraw the crossbar, then switch to a closed annulus at F390. The color order changes in that cut. Keep the inner hole clean. Rotate the hue field clockwise with deceleration. The first blue satellite appears at F407, red follows at F409, then four groups develop. Recoil from F439. Avoid starting with all twelve dots in place.

`Energy.orbit(ctx, x, y, frame, scale)` renders the ring from F390 onward. At scale 1 allow roughly 960 px square around the center. The demo uses a scale of 0.335 on a 320 px square. For another mark, select an anchor and geometric relationship that survives the cut. Preserve the small delay between the primary and secondary actions.

## Stretch before defocus · F1284–1414

[Inspect the teal sequence](../assets/studies/index.html#F1284). Draw on `#000d11`. Start with a 220 px circle, then stretch it. Enlarge again to 962 × 450 and pull back about 9%. Let focus keep changing as the outer shape settles. Move the cyan highlight toward the right. Use a radial cap profile with a feathered transition to the straight edge, or a blurred duplicate behind a directional mask. Leave the left edge and any label sharp. A single global blur fails this check. After F1350, stagger a vertical column of shapes around the same centerline.

```js
// Classic script assets/energy.js, using the study artboard and background
ctx.fillStyle = '#000d11';
ctx.fillRect(0, 0, 1920, 1080);
Energy.capsule(ctx, 960, 540, 1349);
const {width, height, spread} = Energy.focusPose(1349);
```

The current renderer softens both color and alpha on a separate transparent layer. It does not require the sample background. [Inspect the cap](../assets/13-local-light.png) on a light ground and a dark one. `Energy.softSurface(ctx, sigma, axis, dx, paint)` draws around a translated origin. `axis` gives the sharp and soft endpoints as `[x0,y0,x1,y1]`, `dx` offsets the blurred exposure and `paint` receives the drawing context. Keep the artwork and blur inside its 1200 × 640 scratch layer. Put ink, focus indication and hit testing on a stable layer above it. Compare scan lines across the center using [the measurement notes](film.md). Width, height and focus have different keyframes.

## 1 + 1 = 3

![Interactive contact colors](../assets/07-one-plus-one-equals-three.png)

For diffuse layers in an icon, [follow the hidden corner](icons-and-identity.md#trace-the-hidden-corner). The geometric study below uses a sharp boundary.

Design a third, brighter hue that occupies just the intersection. Ordinary opacity mixing cannot guarantee the desired color. The demo uses a clipped duplicate of the moving path. For two independent fills and a designed contact, give the duplicate the same transform as the original. No light should remain when the paths separate. This is an art-directed overlap, not a physical lighting simulation.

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

### Four demo recipes

| Companion Square | Draggable Sphere | Clipped Intersection (`1+1=3`) |
| --- | --- | --- |
| Blush `#ffdbf0` | Red `#ff5364 → #f51e2c` | Neon Magenta `#ff94e1 → #ff52b8 → #ff3868` |
| Sky `#b4e0ff` | Blue `#3b97ff → #005ef5` | Luminous Violet `#c9baff → #8b88ff → #5384ff` |
| Yellow `#ffe600` | Amber `#ffd026 → #ff9900` | Rose Pink Bloom `#ffd4f7 → #ffa2ea → #ffbf80` |
| Mint `#aef5b7` | Green `#19c86d → #009444` | Electric Cyan `#96f2ff → #48d4ff → #17c694` |

Synchronize the positions of `.opo-circ` and `.opo-ix`. Use the SVG inverse screen transform for a letterboxed viewport. Capture and release pointer input, including cancellation. Supply keyboard-accessible collide and separate controls. Verify full separation, a thin overlap and a deep overlap for every pair. Use a unique ID prefix when rendering the example more than once.
