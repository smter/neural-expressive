# Neural Expressive — Google AI Era Design Skill & Interactive Prototype

An agent skill (`skills/google-ai-era-design`) and interactive HTML/WebGL2 prototype reproducing Google’s AI Era visual language—energy glow, hue-shifted color ramps, `1+1=3` additive intersections, WebGL2 Borealis auras, conversational cadence UI, bioluminescent single-hue SVG icons, and fluid wordmark marks.

## Install the Skill

```bash
npx skills add smter/neural-expressive
```

Or clone and symlink directly into `~/.agents/skills/`:

```bash
git clone https://github.com/smter/neural-expressive.git
ln -s "$(pwd)/neural-expressive/skills/google-ai-era-design" ~/.agents/skills/google-ai-era-design
```

## Skill Architecture

Designed with progressive disclosure for low context load:

- [`skills/google-ai-era-design/SKILL.md`](skills/google-ai-era-design/SKILL.md) — Core leading vocabulary, pixel-sampled hue-shifted token table, motion/surface invariants, branch router, and checkable completion criteria.
- [`skills/google-ai-era-design/references/energy-and-cadence.md`](skills/google-ai-era-design/references/energy-and-cadence.md) — Glowing conic prompt bar, 3D diamond dot-matrix field, voice waveform capsule, deep teal 4-lobe morph, and Gemini Live optical focus/recede.
- [`skills/google-ai-era-design/references/shaders-and-bento.md`](skills/google-ai-era-design/references/shaders-and-bento.md) — WebGL2 Borealis GLSL shader, AI Mode morph pill, interactive Circle-to-Search lasso, and dark kinetic control constellation.
- [`skills/google-ai-era-design/references/color-and-optics.md`](skills/google-ai-era-design/references/color-and-optics.md) — Hue-shifted vs. linear gradient pills, continuous spectral ring with 12 orbiting droplets, and draggable `1+1=3` SVG `<clipPath>` intersections.
- [`skills/google-ai-era-design/references/icons-and-identity.md`](skills/google-ai-era-design/references/icons-and-identity.md) — Bioluminescent 3×5 icons bento, macro ignition cards, sub-pixel dynamic Wordmark X-Ray, and cursor-reactive Fluid Gradient G.

## Visual Showcase

| Opening Energy Prompt | WebGL2 Borealis Dome |
| --- | --- |
| ![Hero Prompt](skills/google-ai-era-design/assets/01-hero-prompt.png) | ![Borealis Dome](skills/google-ai-era-design/assets/03-borealis-dome.png) |

| Conversational Cadence | Light Products Bento & Circle to Search |
| --- | --- |
| ![Cadence](skills/google-ai-era-design/assets/02-cadence.png) | ![Products Bento](skills/google-ai-era-design/assets/04-products-bento.png) |

| Hue-Shifted Palette & Spectral Ring | Interactive 1+1=3 Chromatic Lab |
| --- | --- |
| ![Hue Shift](skills/google-ai-era-design/assets/06-hue-shift-pills.png) | ![1+1=3 Lab](skills/google-ai-era-design/assets/07-one-plus-one-equals-three.png) |

| Bioluminescent 3×5 Icons Bento | Wordmark X-Ray & Fluid Gradient G |
| --- | --- |
| ![Icons Bento](skills/google-ai-era-design/assets/08-icons-bento.png) | ![Fluid Gradient G](skills/google-ai-era-design/assets/10-fluid-gradient-g.png) |

## Live Prototype

Open [`index.html`](index.html) directly in any modern browser (no build step or local server required).
