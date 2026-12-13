# Energy Prompt & Conversational Cadence

Reference implementations for **energy** prompt bars, background dot-matrix wave fields, and the four-phase conversational **cadence**.

![Luminous Prompt Bar & Diamond Dot-Matrix](../assets/01-hero-prompt.png)

## Case 1 — Luminous Prompt Pill (`Ask anything` → `Generating` → Response)

### Structure (tight optical shell)

Keep `.prompt-aura-outer`, optical streaks, and `.prompt-beam-ring` inside a dedicated `.prompt-pill-shell` wrapping **only** the input pill. Place preset chips and response drawers as siblings outside `.prompt-pill-shell` so the conic border hugs the 70px pill instead of stretching around child drawers.

```html
<div class="prompt-theater" data-state="idle">
  <div class="prompt-pill-shell">
    <div class="prompt-aura-outer" aria-hidden="true"></div>
    <div class="prompt-streak-top" aria-hidden="true"></div>
    <div class="prompt-streak-bottom" aria-hidden="true"></div>
    <div class="prompt-beam-ring" aria-hidden="true"></div>
    <form class="prompt-pill">...</form>
  </div>
  <div class="prompt-chips">...</div>
  <div class="hero-response-card">...</div>
</div>
```

### Conic laser ring + dual optical streaks

Register `--beam-angle` via `@property` so CSS interpolates conic rotation smoothly on the compositor:

```css
@property --beam-angle { syntax: "<angle>"; initial-value: 0deg; inherits: false; }

.prompt-pill-shell { position: relative; border-radius: 999px; }
.prompt-beam-ring {
  position: absolute; inset: -2px; border-radius: 999px; padding: 2px;
  background: conic-gradient(from var(--beam-angle),
    #3186ff 0deg, #79c8ff 42deg, rgba(255,255,255,0.06) 95deg,
    rgba(255,255,255,0.04) 170deg, #a9a8ff 210deg, #ff63a1 245deg,
    #fc423f 275deg, #fec802 305deg, #01af57 335deg, #3186ff 360deg);
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor; mask-composite: exclude;
  animation: spinBeam 6.5s linear infinite;
}
.prompt-theater[data-state="generating"] .prompt-beam-ring { animation-duration: 1.8s; }
@keyframes spinBeam { to { --beam-angle: 360deg; } }

.prompt-streak-top {
  position: absolute; top: -1px; left: 10%; right: 8%; height: 3px; border-radius: 99px;
  background: linear-gradient(90deg, transparent, rgba(121,200,255,0.95), rgba(49,134,255,0.9), transparent);
  filter: blur(2.5px);
}
.prompt-streak-bottom {
  position: absolute; bottom: -1px; left: 6%; right: 16%; height: 3px; border-radius: 99px;
  background: linear-gradient(90deg, transparent, rgba(254,200,2,0.85), rgba(252,66,63,0.92), rgba(255,99,161,0.88), rgba(169,168,255,0.85), transparent);
  filter: blur(3px);
}
```

## Case 2 — 3D Diamond Dot-Matrix Wave Field

Render a 28px grid of 45°-rotated micro-diamonds on an obsidian `<canvas>` that undulates radially from the cursor and emits a ring surge when a prompt submits (`heroEnergyPulse = 1`, decaying by `*= 0.965` per frame):

```js
const dist = Math.hypot(x - cx, y - cy);
const wave = Math.sin(dist * 0.014 - t * 1.9) * 0.5 + 0.5;
const radialFade = Math.max(0, 1 - dist / (Math.max(w, h) * 0.62));
const surge = heroEnergyPulse * Math.exp(-Math.pow((dist - (1 - heroEnergyPulse) * 460) / 90, 2));
const alpha = (0.08 + wave * 0.26 + surge * 0.72) * radialFade;
const sz = 1.6 + wave * 2.2 + surge * 3.4;
```

---

![Conversational Cadence — Listening, Thinking, Responding & Receding](../assets/02-cadence.png)

## Case 3 — Voice Waveform Capsule (`Listening`)

Drive 25 rounded vertical capsule bars through a Gaussian envelope (`exp(-norm^2 * 4.2)`) so center bars peak tall in electric blue → periwinkle (`#9798ff` → `#3b82ff` → `#1e6ef8`) while outer bars settle into muted blue dots. Smooth every bar toward its target with spring lerp (`heights[i] += (targetH - heights[i]) * 0.22`) and add a decaying `voiceBurst` scalar on user click.

## Case 4 — Deep Teal Expressive 4-Lobe Morph (`Thinking`)

Surface: `linear-gradient(180deg, #0b1c1a, #0f2825)` with bottom radial cyan glow. Morph smoothly between a soft rounded square and a plump 4-lobe clover:

```js
const morphAmt = 0.5 + 0.5 * Math.sin(t * 1.05);
const lobeAmp = 3.8 + morphAmt * 8.2; // keep amp <= 12px for plump clover rather than skinny cross
const baseR = 58;
for (let i = 0; i <= 120; i++) {
  const a = (i / 120) * Math.PI * 2;
  const r = baseR + Math.cos(4 * a) * lobeAmp + Math.cos(8 * a) * (lobeAmp * 0.14);
  // moveTo / lineTo (cos(a)*r, sin(a)*r)
}
```

Fill with an off-center specular radial gradient (`#7afff7` → `#19dfd6` → `#0aa59f`), `shadowBlur = 24`, and a translucent `2.5px` rim (`rgba(196, 255, 252, 0.62)`).

## Case 5 — Gemini Live Optical Focus & Aura Recede (`Responding` → `Receding`)

- **Optical focus greeting**: Animate the destination phrase (`to Gmail`) gently between `filter: blur(2.6px); opacity: 0.72` and `filter: blur(0px); opacity: 1` while listening.
- **Synthesis stack**: Reveal user bubble → `"✦ Scanning your inbox."` pill → AI answer bubble → grounded source card in sequence.
- **Receding aura**: Keep bottom periwinkle/sky gradients on `.gl-aura`; when `data-phase="receding"` activates, transition `.gl-aura` to `opacity: 0.22; transform: translateY(34px) scale(0.92)` over `0.9s var(--ease-expressive)` so energy visibly steps back once the answer is ready.
