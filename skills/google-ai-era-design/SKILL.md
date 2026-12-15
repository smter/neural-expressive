---
name: google-ai-era-design
description: Design, implement or critique a Google AI Era–inspired interface, visual system or motion study. Use for Google Design visual language, expressive AI interactions, luminous prompts, folded spark fields, voice, generation, selection, hue-shifted icons and frame comparisons. Includes annotated boards and offline renderers. General Material component setup alone is outside this scope.
---

# Google AI Era design

Build the user’s product in its own voice. Make it clear what the person can do, what the system is doing and what the person now owns. Read [the design principles](references/design-principles.md) and **open the relevant images** in the [visual index](references/visual-index.md). For side-by-side examples and direct frame jumps, open the [bilingual visual guide](assets/guide/index.html). Start with one state sequence and one detail. Use the asset paths relative to this skill. There is no dependency on a previous chat or the parent repository.

## Begin with the outcome

- Identify a concrete object the person changes. Write a realistic example of its final state first. Preserve the host’s brand, language, type scale, conventions and input semantics. Choose an original subject when the brief is open.
- Pick the moment where someone could lose track of the action. Name its trigger, the element that carries the light, the direction, the receiving surface and the event that ends it. Keep a visible result after the motion ends. An edit early in the flow must change a downstream view. [See an itinerary edit survive](assets/17-outcome.png) or [follow a saved mix](assets/18-soundscape.png).
- Give a utility one local cue near the active control. Give a conversation more room, fewer boundaries and a quiet neutral base. Let a single primary movement hand attention to the next one. If many effects are requested, distribute them across the flow. Keep reading and editing surfaces steady.
- For an editorial page, introduce one subject and a reason to care. Let the reader try it. Explain the color, light and geometry after they have done visible work. For a product showcase, put the promise and a useful way in beside a working product. Put actual task controls inside the device. A narrow viewport should still reach the task quickly.

## Route by task

| Need | Inspect first | Then use |
| --- | --- | --- |
| Launch or first usable frame | [Impact and transfer](assets/11-opening.png) | [Opening guide](references/opening.md) · [30 fps player](assets/opening/index.html) |
| A question, text or voice | [Rim and fabric](assets/01-hero-prompt.png) · [Wave](assets/15-voice.png) | [Energy and cadence](references/energy-and-cadence.md) |
| Generation or sustained work | [Blue exposure](assets/12-generation.png) · [Progress](assets/14-mobile.png) | [Motion in products](references/motion-in-products.md) |
| Flowing diamond backdrop | [Live folds](assets/guide/index.html#18-soundscape) | [Timing](references/energy-and-cadence.md#ambient-folds) · [Renderer](assets/ambient-field.js) |
| A control or image selection | [Local contours](assets/13-local-light.png) · [Selection](assets/04-products-bento.png) | [Surfaces and optional shader](references/shaders-and-bento.md) |
| Color, overlap or focus | [Ramps](assets/06-hue-shift-pills.png) · [Contact](assets/07-one-plus-one-equals-three.png) | [Color and optics](references/color-and-optics.md) |
| Icons, type or an identity reveal | [Silhouettes](assets/08-icons-bento.png) · [Two scales](assets/10-fluid-gradient-g.png) | [Icons and identity](references/icons-and-identity.md) |
| Match an edit or critique an effect | [Shot log](references/film.md) | [60 fps player](assets/studies/index.html#F782) · [136 cues](assets/studies/score.js) |

## Build the interaction

1. Place the real input, buttons, labels, media and result first. Use a consistent icon family and visible keyboard focus. Preserve recognizable silhouettes at small sizes. Check that the product is understandable with all light layers off.
2. Key geometry, opacity, hue and local focus separately. For a handoff, sample the current pose before changing state. Preserve registration from rest to motion. Soften the surface where the light moves, keeping text and icons sharp. [Renderer choices and lifetimes](references/motion-in-products.md#choose-the-lightest-suitable-technique) apply across CSS, SVG, Canvas and native stacks.
3. Bind direction and duration to the action. A reveal plays once. For an ambient backdrop, keep the folds drifting quietly while visible, independently of task state. A listening or waiting cue may loop only while the matching state is active. Match position, intensity and velocity across a loop. A known result terminates it immediately. Give cancel, failure and retry their own outcomes. Use measured progress when available.
4. Drive the UI from one state owner. Protect drafts, focus, selections, playback and edits from stale timers or async completions. If a guided tour is requested, let a person interrupt it without losing their work. Simulated replies, signals and recognition need an honest label. Avoid starting audio or accessing sensors without a user action.
5. Choose a useful reduced-motion pose. Keep the outcome and controls available without GPU effects. Stop hidden rendering. For static work capture a legible instant and preserve its negative space. A motion board is a reference for geometry and timing, never the finished interactive surface.

## Use the portable studies selectively

The two players open locally from this folder. They contain procedural interpretations and sample content. The 60 fps player can compare an authorized local v32 film. The two edits use different clocks. Keep source videos and extracted frames outside published deliverables. Treat the essay, film observations and product extensions as separate evidence.

For web code use classic scripts. Load [energy.js](assets/energy.js) first. Add [prompt-motion.js](assets/prompt-motion.js) for a held edge and edits, or [interaction.js](assets/interaction.js) for speech geometry and gesture paths. The latter’s `photoSelection` is specific to the bundled aurora image. Replace its subject map for any new content. For complete scene studies see the [load order](references/motion-in-products.md#verification-for-close-studies). Port only the geometry needed. Avoid copying study labels, service names, prewritten replies or unrelated effects. A standalone HTML deliverable must embed its dependencies and work outside this folder.

## Verify the result

- Exercise a complete path with changed input, a mid-action cancellation, a second attempt and an edited result. Inspect the default screen after entry, the active state and the result. Open a sheet with only one saved result. Check that persistent controls neither cover it nor take focus. Test reduced motion, keyboard, narrow touch layout, text overflow, hidden tabs and missing renderers where relevant.
- Compare rest, first movement, peak, handoff, loop seam and exit at the intended size. Look at the path, sharp side, darkest gap, color order and precise moment of transfer. For close studies use matching source crops, judge the live interface as well as the isolated drawing, and report remaining differences.
- State what was tested, what remains simulated and which choices extend the reference. Never imply official approval or a pixel match without evidence.
