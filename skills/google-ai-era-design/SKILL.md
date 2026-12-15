---
name: google-ai-era-design
description: Design, implement or critique a Google AI Era–inspired interface, visual system or motion study. Use for Google Design page composition, expressive AI interactions, agent handoffs, editable results, luminous prompts, folded spark fields, voice, selection, icon families, optical sizing, layered marks and frame comparisons. Includes annotated boards and offline renderers. General Material component setup alone is outside this scope.
---

# Google AI Era design

**Design the last frame first.** Show a real object in the user’s product after the light fades. Someone who missed the animation should be able to tell what changed, where the work lives and what they can do next. Keep the host’s language, brand, type scale and controls. Choose an original subject when the brief is open.

Read [the design principles](references/design-principles.md) and open one or two relevant images in the [visual index](references/visual-index.md). For direct frame jumps use the [bilingual guide](assets/guide/index.html). All paths are relative to this skill. Distinguish the essay’s ideas, observed film poses and independent product choices. Timings, roles and palette examples are local decisions.

## Design one sequence

Answer these questions while designing and again with the result in front of you. Use the actual content and actions. Skip questions outside the brief.

1. **Where is the person looking?** Protect that text, image or control. Keep navigation stable. Let the items people need to compare look distinct.
2. **What happened?** Identify the event that warrants feedback. Point from the source to the next useful surface only when it is ready.
3. **Who takes the next step?** Distinguish preparing a draft, submitting it, delegating work and waiting for a human decision. Label each actor and action clearly.
4. **When should it go quiet?** End each cue with its own operation. An artifact can be saved while work continues. Pause a blocked operation’s motion while a person decides.
5. **What remains with motion off, on a phone or on return?** Find the changed value, its source and the next action. Match the product’s actual storage lifetime.

For an editorial page, introduce one subject and a reason to care. Let the reader try it before explaining its light and geometry. For a showcase, place the promise beside a usable product. Keep task controls inside the device and reachable on a narrow viewport.

## Route by task

| Need | Inspect first | Then use |
| --- | --- | --- |
| A workspace, reading surface or library | [Conversation](assets/02-cadence.png) · [Saved mix](assets/18-soundscape.png) | [Layout and reading](references/layout-and-reading.md) |
| Point, edit, compare or apply | [Selection](assets/04-products-bento.png) · [Try the caption editor](assets/guide/index.html#19-revision) | [Interaction and agency](references/interaction-and-agency.md) |
| Delegation, approval or partial success | [Progress](assets/14-mobile.png) · [Result](assets/17-outcome.png) | [Product workflows](references/product-workflows.md) |
| Launch or first usable frame | [Impact and transfer](assets/11-opening.png) | [Opening guide](references/opening.md) · [30 fps player](assets/opening/index.html) |
| A question, text or voice | [Rim and fabric](assets/01-hero-prompt.png) · [Wave](assets/15-voice.png) | [Energy and cadence](references/energy-and-cadence.md) |
| Generation or sustained work | [Blue exposure](assets/12-generation.png) · [Progress](assets/14-mobile.png) | [Motion in products](references/motion-in-products.md) |
| Flowing diamond backdrop | [Live folds](assets/guide/index.html#18-soundscape) | [Timing](references/energy-and-cadence.md#ambient-folds) · [Renderer](assets/ambient-field.js) |
| A button, watch or phone | [Local contours](assets/13-local-light.png) | [Surfaces and optional shader](references/shaders-and-bento.md) |
| Color, overlap or focus | [Ramps](assets/06-hue-shift-pills.png) · [Contact](assets/07-one-plus-one-equals-three.png) | [Color and optics](references/color-and-optics.md) |
| Icons or small brand marks | [Three views](assets/08-icons-bento.png) · [Move the layers](assets/guide/index.html#20-icon-anatomy) | [Icons and identity](references/icons-and-identity.md) · [Five examples](assets/icon-sources.svg) |
| Type or an identity reveal | [Guides](assets/09-wordmark-xray.png) · [Two scales](assets/10-fluid-gradient-g.png) | [Icons and identity](references/icons-and-identity.md) |
| Match an edit or critique an effect | [Shot log](references/film.md) | [60 fps player](assets/studies/index.html#F782) · [136 cues](assets/studies/score.js) |
| Review a product flow | [Follow one change](assets/18-soundscape.png) | [Product review](references/product-review.md) |

## Build the interaction

1. Place the real content, actions and result first. Preserve native input, visible focus and recognizable icon silhouettes. A bright spot can imply a button. Remove false targets. Keep editing, comparison and reading steady.
2. Give a utility one local cue. Give a conversation more room. Sample the current pose at handoff. Carry position and velocity through the turn, including when an actor’s hue changes. Separate the thin highlight, folded marks and soft falloff. Keep ink sharp. See [lifetimes and renderer choices](references/motion-in-products.md#choose-a-lifetime).
3. Play a reveal once. Loop the smallest live signal while its operation runs, joining position, intensity and velocity. Use measured progress when available. A quiet ambient field may drift independently while visible. Stop hidden rendering and provide a still pose for reduced motion.
4. Derive feedback from the same facts as the controls. Keep the artifact, current activity and next decision distinct. Preserve successful steps on partial failure and retry only the failed step. Protect drafts, focus, edits and playback from stale callbacks. Let people interrupt a tour. Label simulations and wait for user action before playing audio or using sensors.

## Use the portable studies selectively

The two players open locally. The 60 fps player accepts an authorized local v32 film. The two edits use different clocks. Keep source videos and extracted frames outside published deliverables.

For the bundled web renderers use classic scripts. Load [energy.js](assets/energy.js) first. Add [prompt-motion.js](assets/prompt-motion.js) for a held edge and edits, or [interaction.js](assets/interaction.js) for speech geometry and gesture paths. Its `photoSelection` maps only the bundled aurora image. Replace that map for new content. See the [scene load order](references/motion-in-products.md#verification-for-close-studies). Port only the geometry needed. A standalone HTML deliverable must embed its dependencies and work outside this folder.

## Verify the result

- For a product, [exercise the relevant path](references/product-review.md). Change a value, interrupt, retry and check the downstream result. Compare the outcome with all light layers off. Keep static work legible in its chosen pose.
- For an icon family, compare the smallest use in color, grayscale and solid ink. [Trace the light](references/icons-and-identity.md#trace-the-hidden-corner) to a physical edge or a meaningful source. Check the real background and the fully separated pose when layers move.
- For motion, compare rest, first movement, peak, handoff, loop seam and exit at the intended size. Look at the path, sharp side, darkest gap, color order and moment of transfer. For close studies compare matching source crops as well as the live interface.
- State what was tested, what remains simulated and which choices extend the reference. Never imply official approval or a pixel match without evidence.
