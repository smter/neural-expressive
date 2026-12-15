# Neural Expressive

An independent design skill and six-act prototype studying [Google in the AI Era](https://design.google/library/google-ai-era-visual-identity). The central question is when a user needs to see a change of state. The examples explore a short trace, a dark field of sparks, voice, task progress, selection, color and icon motion.

## Start here

Open the HTML files in a local checkout. No install or development server is needed. GitHub shows the source when you follow an HTML link on the web.

| Step | Open | Try it |
| --- | --- | --- |
| 1. Watch | [Six-act prototype](index.html) | Follow the light from the opening into the first editable prompt. |
| 2. Inspect | [Visual guide · 中英双语交互图谱](skills/google-ai-era-design/assets/guide/index.html) | Switch between English and Chinese. Browse 20 boards, inspect a frame or take an icon apart. |
| 3. Listen | [声屿 · Soundscape mixer](examples/soundscape/index.html) | Mix a night train, rain and piano. Pause the sound and watch what keeps moving. |
| 4. Create | [Use the skill](#use-the-skill) | Apply the same ideas to a new interaction in your own product. |

## A working example · 声屿

The [mixer study](skills/google-ai-era-design/assets/guide/index.html#18-soundscape) follows one edit from the prompt to a saved mix. Try it in the [full app](examples/soundscape/index.html), built from the skill in a separate session.

1. Enter `夜行列车、细雨和钢琴` or `night train, rain and piano` and submit. Follow the spark from the prompt to the moon.
2. Press play. Set **细雨** (rain) to 30% and tap the heart. Switch scenes, then open **收藏夹** (favorites) and recall the mix. Check the rain level in both places.
3. Pause playback. The meter stops with the sound. The diamonds behind the phone keep drifting unless reduced motion is on.

[![The prompt, the new scene, its three volume controls and the saved mix](skills/google-ai-era-design/assets/18-soundscape.png)](examples/soundscape/index.html)

The Chinese interface accepts Chinese and English keywords. [Scene matching](examples/soundscape/scenes.js) selects up to four tracks. [Web Audio](examples/soundscape/audio.js) synthesizes them on the device after you press play. Drafts and favorites stay in the browser when storage is available. The example uses the skill’s motion scripts and lives outside the installable skill folder.

### Share a single HTML file

To share the visual guide or sound mixer without the checkout, run the [offline builder](scripts/build-standalone.cjs) with Node 22 or newer from the repository root.

```sh
node scripts/build-standalone.cjs
```

Each file in `tmp/standalone/` opens independently offline. `Neural-Expressive-Visual-Guide.html` includes both players and all 20 boards. It opens in Chinese with an English switch. `Studio.html` includes the mixer, six illustrations and the sound engine. Edit the source files and rebuild to refresh these copies.

## Explore the prototype

- Open [the interactive prototype](index.html) without a fragment to play the full story. The opening fills the viewport and passes its blue light to the live prompt. **Skip** advances past the opening. **Stop tour**, Escape or taking control ends the tour. Use **Play the full story** to start over, or **Replay opening** for the opening alone. Chapter links and reduced motion bypass autoplay. [Go straight to the prompt](index.html#act-hero).
- Type “Help me imagine Alaska” and pause mid-sentence. Press Enter to send, then edit or press Escape to stop. The microphone adds an editable sample question. The separate three-bar button previews a conversation and restores your draft. The plus holds the lights on. Voice and replies work locally without microphone access.
- In [A conversation in light](index.html#light-in-motion), choose the trip length, change a departure time, check an item and add an activity. Open the itinerary to see the changes and download a text copy. Try the phone keyboard and edit its question, drag the light controls, pause the task and open its flight details. The examples share one trip in page memory. Reloading resets it.
- Start at [the horizon](index.html#horizon). Type a search, open AI Mode and press Escape to keep the draft, then reopen it to ask a question. Stop or send the speech example. [Draw on the image](index.html#circle-story) with a mouse, pen or finger, or use the subject buttons. Try a tree and then the hiker before opening Live. Selection uses five regions of this particular image. The page does not access a camera, a microphone, an inbox or a remote recognition service.
- Inspect the [Gmail conversation](index.html#mail-story) at any step, then explore hue shifts, overlapping colors, the Chat smile and [17 marks](index.html#icons-bento). Compare Original, Grayscale and Silhouette on the same mark. Watch the painted date disappear while the hole in the pin stays open. Secondary examples are available below the conversation. Responses, audio activity and progress are simulated. The demo can use online fonts and falls back to local faces.
- For playback controls, open [the separate preloader study](index.html#preloader). **Full 6s** loops F0–179 of the *Limitless* v42 study at 30 source frames per second. Watch the yellow tip come into focus before the blue tip. The mark dips, turns in the air and dissolves into light as it lands. At ¼×, follow the blue tip through the turn and step across F131–134 to inspect the transfer to the field. The study plays independently of the first act.
- Choose **Impact** to loop the isolated field and its lights over F131–179. The left fold moves outward first while the right shoulder rises almost vertically. **Diamond** switches the small, inward-curving marks from *Sizzle* v32 (F938–985) to circles on the same v42 trajectories. Turn **Edges** and **Glow** off to see the field alone. **Lighting** controls the relative brightness and size of the marks.
- Drag the slider or press ← and → to pause and step. **F138** recalls the reference pose at 4.600 s. Switch ranges while paused at F131–132 to compare the field with and without the falling light. During playback a range change starts its loop from the beginning. Reduced motion starts paused at F138. Escape or the close button returns to the demo.
- To inspect the afterglow, leave **Glow** on and turn off **Edges**. A cyan arc appears at F134, flashes nearly white at F136–137 and settles near the center. From F150, watch the fine pattern along its lower rim. It keeps moving through F179 after the wider field fades.
- Open [Motion studies](skills/google-ai-era-design/assets/studies/index.html) for the offline film comparison. Choose any of 16 chapters and 136 cues. Type a frame, use ← →, or loop at ¼×, ½× or 1×. The study opens on F938. The canvas is a procedural reconstruction. It does not require the film.
- For side-by-side review, choose **Compare local film** and select the full v32 MP4, 1920 × 1080, 60 fps, frames 0–3000. This uses a local object URL. Pause after a seek to let the decoder catch up. Seeking uses the midpoint of the requested frame and depends on the browser and encode. The repository contains no source footage.

Use a recent browser with Canvas 2D, `Path2D`, `roundRect` and conic gradients. Borealis falls back to CSS and the dot study has a Canvas 2D renderer.

## Use the skill

```bash
npx skills add smter/neural-expressive
```

Or clone and symlink directly into `~/.agents/skills/`:

```bash
git clone https://github.com/smter/neural-expressive.git
ln -s "$(pwd)/neural-expressive/skills/google-ai-era-design" ~/.agents/skills/google-ai-era-design
```

For a branch under review, copy or link the entire `skills/google-ai-era-design` directory from that checkout. The skill's player, renderers and reference images are self-contained. See [SKILL.md](skills/google-ai-era-design/SKILL.md) for the workflow. Try a prompt like this one.

> Add a voice note to the existing editor. Keep its typography and brand. Use a local rim on activation, hand off to a live waveform, show a transcript on stop, and include denial, cancel and reduced-motion states.

The installed folder includes the [visual index](skills/google-ai-era-design/references/visual-index.md), [principles](skills/google-ai-era-design/references/design-principles.md), [30 fps opening](skills/google-ai-era-design/assets/opening/index.html) and [60 fps studies](skills/google-ai-era-design/assets/studies/index.html). Each player works from an extracted copy. No source film is included.

## Evidence and implementation

| Question | Guide |
| --- | --- |
| How do people move between a library, editor and reading view? | [Layout and reading](skills/google-ai-era-design/references/layout-and-reading.md) |
| How can someone choose a precise target, compare and apply a change? | [Interaction and agency](skills/google-ai-era-design/references/interaction-and-agency.md) |
| What happens when one step succeeds and another fails? | [Product workflows](skills/google-ai-era-design/references/product-workflows.md) |
| How do I check the result after interruption, return or export? | [Product review](skills/google-ai-era-design/references/product-review.md) |
| How should a working control enter, loop, finish or recover? | [Motion in products and renderer choices](skills/google-ai-era-design/references/motion-in-products.md) |
| How does a moving mark transfer its light to a surface? | [Observation methods and reusable lessons from the six-second opening](docs/limitless-motion.md) |
| How do focus, typing and cancellation share the same light? | [Interaction timing and implementation notes](docs/prompt-interaction.md) |
| Which shots support a decision? | [Frame ranges, measurements and the six-act audit](skills/google-ai-era-design/references/film.md) |
| What changes on focus, speech or completion? | [Prompt, dark texture and conversation](skills/google-ai-era-design/references/energy-and-cadence.md) |
| How do effects adapt to a button, watch, image or selection? | [Product surfaces and optional shader](skills/google-ai-era-design/references/shaders-and-bento.md) |
| How do two colors meet, a ring close or one edge lose focus? | [Color, contact and focus](skills/google-ai-era-design/references/color-and-optics.md) |
| What makes a tool recognizable at rest and in motion? | [Icons and identity](skills/google-ai-era-design/references/icons-and-identity.md) |

[energy.js](skills/google-ai-era-design/assets/energy.js) provides small Canvas renderers shared by the two pages. [score.js](skills/google-ai-era-design/assets/studies/score.js) contains the chapter and cue boundaries. [scenes.js](skills/google-ai-era-design/assets/studies/scenes.js) draws deterministic studies at a given frame. The interactive product demo uses its own event timing. The studies simplify photos, devices, type and marks. The Borealis modes, historical type comparisons, sound cues and draggable color lab are additional experiments. This project is unaffiliated with Google.

## Check a change

Run `node --test tests/*.test.cjs` with Node 22 or newer. The tests use built-in modules and require no installation. For visual checks compare F389/390/407, F938/985, F1317/1328/1349, F1785/1794, F2332/2365/2399/2466, F2541/2542 and F2939/2940. Also try rapid replay and reset, keyboard controls, a narrow viewport, reduced motion and WebGL disabled. See [the review checklist](tests/README.md).

## Visual studies

[Browse 20 annotated boards and jump to related frames](skills/google-ai-era-design/assets/guide/index.html) in English or Chinese. These are captures of the prototype and code studies. The film stays local.

Try [Icon anatomy](skills/google-ai-era-design/assets/guide/index.html#20-icon-anatomy). Hide the waveform, drag the layers and reveal the back edge. Compare a hard intersection with a diffuse one, then check the same glyph at three small sizes. The [five source examples](skills/google-ai-era-design/assets/icon-sources.svg) show where each accent comes from.

In the [caption editor](skills/google-ai-era-design/assets/guide/index.html#19-revision), change one line, compare it on the same image, apply or undo and export the current subtitles as SRT. Edits live until reload. This independent product exercise uses three local cues on a still photograph.

| Blue exposure and moving edge | Search and voice |
| --- | --- |
| ![The six states of the generating button](skills/google-ai-era-design/assets/12-generation.png) | ![Editable controls and four waveform poses](skills/google-ai-era-design/assets/15-voice.png) |

| Phone and progress | Changes carried to the next view |
| --- | --- |
| ![Local light across devices](skills/google-ai-era-design/assets/14-mobile.png) | ![Time and packing edits in the itinerary](skills/google-ai-era-design/assets/17-outcome.png) |

| Focused prompt and spark field | Borealis horizon |
| --- | --- |
| ![Hero Prompt](skills/google-ai-era-design/assets/01-hero-prompt.png) | ![Borealis horizon](skills/google-ai-era-design/assets/03-borealis-dome.png) |

| A booking and its source | Circle to Search |
| --- | --- |
| ![Cadence](skills/google-ai-era-design/assets/02-cadence.png) | ![Photo selection](skills/google-ai-era-design/assets/04-products-bento.png) |

| Hue-shifted palette | Interactive 1+1=3 Chromatic Lab |
| --- | --- |
| ![Hue Shift](skills/google-ai-era-design/assets/06-hue-shift-pills.png) | ![1+1=3 Lab](skills/google-ai-era-design/assets/07-one-plus-one-equals-three.png) |

| Icon silhouettes | Mark and smile |
| --- | --- |
| ![Icon viewer](skills/google-ai-era-design/assets/08-icons-bento.png) | ![Contraction and smile](skills/google-ai-era-design/assets/10-fluid-gradient-g.png) |
