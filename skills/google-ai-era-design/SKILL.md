---
name: google-ai-era-design
description: Implement Google’s AI Era visual language—energy glow, hue-shifted color ramps, 1+1=3 additive overlaps, WebGL2 Borealis auras, conversational cadence UI, bioluminescent SVG icons, and fluid wordmark marks. Use when building luminous AI prompt bars, aurora ambient shaders, expressive product bentos, hue-shifted color labs, or animated single-hue icon systems.
---

# Google AI Era Design System

Build interfaces in Google’s AI Era visual language: **energy** gives invisible computation a calm, legible presence across obsidian (`#000000`) and crisp gallery (`#f3f5f8` / `#ffffff`) surfaces.

## Leading vocabulary

Anchor every visual and motion choice to five concepts:

- **Energy**: Luminous translucent layers and responsive gradients that appear when computation is active and recede once results settle.
- **Hue-shift**: Rotating a color into its neighboring spectrum as luminance rises (blue → periwinkle, red → warm pink, yellow → rose, green → electric cyan), replacing chalky linear white-mixing.
- **1+1=3**: Two translucent planes intersecting into an unexpected bright third hue rather than darkening.
- **Cadence**: The four-phase conversational rhythm—**idle** (calm pulse) → **listening** (gathering presence) → **thinking** (shifting morph) → **responding & receding** (answer sharpens, aura withdraws).
- **Bioluminescence**: App icons carry one dominant hue and ignite from within as shapes collide, writing signature details (fold lines, smiles, filaments) onto the surface.

## Universal tokens (single source of truth)

Reuse these pixel-sampled tokens verbatim across every branch:

| Role | Core Stop | Mid Shift | High-Luminance Shift |
| --- | --- | --- | --- |
| Blue → Periwinkle | `#3186ff` | `#7199ff` | `#a9a8ff` |
| Red → Warm Pink | `#fc423f` | `#ff5576` | `#ff63a1` |
| Yellow → Rose Pink | `#fec802` | `#ffbb9b` | `#ffb6e8` |
| Green → Electric Cyan | `#01af57` | `#45bfb8` | `#79c8ff` |
| Borealis Sky / Rim / Core | `#182969` | `#94b6f5` | `#abc4f4` |
| Aurora Teal Surface / Morph | `#0f2825` | `#12d9d0` | `#7afff7` |
| 2026 Brightened Wordmark | `#2f84fd` (G/g) | `#fb3f3b` (o/e) | `#fcbc00` (o) · `#01af57` (l) |

### Motion & surface invariants

- **Curves**: `--ease-expressive: cubic-bezier(0.22, 1, 0.36, 1)` for reveals and morphs; `--ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1)` for tactile rebounds.
- **Typography**: Pair a geometric display face (`Outfit` or `Google Sans Flex`) with a crisp sans body (`Plus Jakarta Sans`) and monospace token labels (`JetBrains Mono`).
- **Vector iconography**: Render every UI control icon (mic, tune, spark, link, close) as inline stroke/fill `<svg>` so styling stays uniform across OSes.
- **Tight optical bounds**: Wrap glow halos and conic laser rings inside a dedicated shell tightly hugging the interactive capsule, keeping chips and sibling controls outside the ring.
- **Adaptive chrome**: Switch floating glass navigation between dark and light surface styles via scroll position, preserving explicit high-contrast fills on primary pill buttons across both modes.

## Pick the branch references you need

Load only the sibling reference files that match the components you are building:

- **Glowing prompt bars, dot-matrix wave fields, or conversational cadence (voice waveform, teal expressive morph, Gemini Live blur-to-sharp & aura recede)** → [`references/energy-and-cadence.md`](references/energy-and-cadence.md)
- **WebGL2 Borealis aurora shaders, light-mode AI product bentos, interactive Circle-to-Search lasso, or dark kinetic control constellations** → [`references/shaders-and-bento.md`](references/shaders-and-bento.md)
- **Hue-shifted gradient pills, continuous spectral rings with orbiting droplets, or draggable `1+1=3` additive intersection physics** → [`references/color-and-optics.md`](references/color-and-optics.md)
- **Bioluminescent single-hue SVG icons, 3×5 icon bentos, wordmark evolution timelines with sub-pixel X-Ray grids, or the cursor-reactive Fluid Gradient G** → [`references/icons-and-identity.md`](references/icons-and-identity.md)

## Build & verify workflow

1. **Select branches** from the map above and read every matching reference file before writing markup.
2. **Define the token block** in `:root` plus `@property` angle registrations (`--beam-angle`, `--ai-angle`) for GPU-smooth conic border animations.
3. **Implement surfaces and physics** following the exact geometry formulas and pitfalls documented in each loaded reference.
4. **Audit live in a headless or CDP-attached browser** across both idle and active states (expanded composers, generating states, shader modes, overlays, and light/dark nav transitions).

## Completion criteria

Every item below must pass in the live rendered page before finishing:

- Zero uncaught exceptions or console errors during initial render and every interactive state transition.
- Every conic laser border and aura halo hugs its target capsule tightly without stretching across sibling chips or drawers.
- Primary navigation buttons maintain legible contrast on both obsidian dark and crisp light sections.
- Every WebGL2 or Canvas2D optical gradient shows zero visible banding (filmic dither applied) and runs smoothly at 60fps with retina DPR scaling.
- Every radial SVG halo uses a padded `viewBox` so outer bloom fades to zero alpha with no rectangular clip edge.
- Dynamic overlays (X-Ray guides, Circle-to-Search brackets) compute coordinates from live `getBoundingClientRect()` bounds with clean descender clearance.
