# Bioluminescent Icons, Wordmark X-Ray & Fluid Gradient G

Reference implementations for the 3×5 **bioluminescence** icon bento, macro ignition cards, wordmark evolution with sub-pixel X-Ray alignment, and the cursor-reactive **Fluid Gradient G**.

![Bioluminescent 3×5 Icons Bento & Macro Cards](../assets/08-icons-bento.png)

## Case 13 — Bioluminescent 3×5 Icons Bento & Macro Cards

### Layout & dominant-hue hierarchy

- Reserve full 4-color fluid blends for foundational platform anchors (**Google G**, **Gemini**, **Cloud**, **Maps**, **Fit**).
- Assign individual tools a single dominant hue with a luminous **1+1=3** internal bloom: **Calendar** (blue sheets → violet overlap), **Keep** (gold bulb → white-rose filament bloom), **Docs** (electric blue → periwinkle corner fold), **Chat** (emerald → sky-cyan contour), **Gmail** (crimson → hot-pink fold), **Slides** (periwinkle layered sheets).
- Arrange a 3-column white-framed bento (`1fr 1.38fr 1fr`): left column hosts Macro Chat + Macro Docs (`#040d33`), center tall card hosts the 3×5 grid on pure `#000000`, right column hosts Macro Keep (`#260318`) + Macro Gmail (`#290303`).

### Key SVG craft pitfalls

1. **Padded `viewBox` for radial glows**: Whenever an SVG contains a soft radial halo circle (such as Keep’s outer bloom), pad the coordinate frame (`viewBox="-20 -20 220 220"` around a `0..180` icon) so opacity reaches `0` inside the viewport with zero hard clip edges.
2. **Self-drawing internal details**: Animate Docs text lines and Chat smiles with `stroke-dasharray: 70` transitioning `stroke-dashoffset: 70 → 0` triggered simultaneously with shape collision.
3. **Diagonal bioluminescent wave**: Stagger ignition across a 3-column grid by `(Math.floor(idx / 3) + (idx % 3)) * 75ms`, scaling each icon `1.22` with `drop-shadow(0 0 18px var(--ic-glow))`.
4. **Silhouette monochrome test**: Support a toggle applying `filter: grayscale(1) brightness(1.25) contrast(1.15)` across the bento to verify every silhouette stands on its own under Android/iOS monochrome theming.

---

![Wordmark Evolution & Sub-Pixel Glyph Craft X-Ray](../assets/09-wordmark-xray.png)

## Case 14 — Wordmark Timeline & Sub-Pixel `Glyph Craft X-Ray`

Render each letter of the wordmark inside its own `<span>` (`G`, `o`, `o`, `g`, `l`, `e`) so era switches morph smoothly across typography styles (1998 3D extruded → 1998 Baskerville → 1999 beveled Catull `Google!` → 2010 flat Catull → 2015 Product Sans → 2026 brightened `Google Sans Flex` / `Outfit`).

### Dynamic sub-pixel X-Ray overlay

Compute X-Ray guides directly from live `getBoundingClientRect()` glyph metrics relative to the stage container—and re-run on `document.fonts.ready`, era switch, and `resize`—so construction circles always hug the rendered glyphs regardless of viewport width:

```js
const wr = wmWrap.getBoundingClientRect();
const boxes = Array.from(wmDisplay.querySelectorAll("span")).map((sp) => {
  const r = sp.getBoundingClientRect();
  return { ch: sp.textContent, color: sp.style.color, x: r.left - wr.left, y: r.top - wr.top, w: r.width, h: r.height };
});
const capY = boxes[0].y + boxes[0].h * 0.21;
const xHeightY = boxes[0].y + boxes[0].h * 0.42;
const baseY = boxes[0].y + boxes[0].h * 0.77;
// Place baseline caption at (baseY + 48) so it clears the lowercase "g" descender cleanly
```

---

![Cursor-Reactive Fluid Gradient G Finale](../assets/10-fluid-gradient-g.png)

## Case 15 — Cursor-Reactive Fluid Gradient G

Draw the circular ring starting at **3 o’clock (`-0.02 rad`)** clockwise around to **~1:30 (`2π - 0.72 rad`)** so the upper-right opening of the letter `G` remains crisp and open, trim the horizontal crossbar flush to the outer circle with `destination-in`, and layer a cursor-tracking specular bloom via `source-atop`:

```js
const R = 132, thick = 46, rMid = R - thick / 2, gapTop = -0.72;
const rot = (mouse.x - 0.5) * 0.65 + Math.sin(t * 0.75) * 0.1;
const cg = ctx.createConicGradient(rot, cx, cy);
cg.addColorStop(0.00, "#3186ff"); cg.addColorStop(0.27, "#01af57");
cg.addColorStop(0.51, "#fec802"); cg.addColorStop(0.61, "#ff7c1c");
cg.addColorStop(0.72, "#fc423f"); cg.addColorStop(0.86, "#ff4d6d");
cg.addColorStop(1.00, "#3186ff");

ctx.beginPath();
ctx.arc(cx, cy, rMid, -0.02, Math.PI * 2 + gapTop, false);
ctx.lineWidth = thick; ctx.lineCap = "butt"; ctx.strokeStyle = cg; ctx.stroke();

const barH = thick * 0.86;
ctx.fillStyle = "#3186ff";
ctx.fillRect(cx - 2, cy - barH * 0.46, R + 2, barH);

ctx.globalCompositeOperation = "destination-in";
ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

ctx.globalCompositeOperation = "source-atop";
// Paint subtle white radial specular sheen centered on cursor position
```
