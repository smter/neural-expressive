# Visual regression checklist

Run `node --test tests/*.test.cjs` first. Then open the files directly from the checkout. Keep captures and optional reference footage outside tracked files. Record the browser, display scale, motion preference and any differences.

## Fullscreen opening into the live prompt

- Open `index.html` at 1440 × 900, 390 × 844 and in landscape. Check that the spark keeps its proportions, both rising bands reach the sides, and the impact touches the bottom. Inspect the small diamonds on portrait screens with and without WebGL2. The opening should fill the viewport through a resize, including while paused.
- Follow the blue rim into the upper edge of the prompt. Check the plus, hint and heading in that order. The form should hold its position until focused. Type as soon as the film clears, without waiting for the title. Check that replay preserves the draft and that **Skip** and Escape release scroll and restore keyboard access.
- Switch away during playback and return. Enable reduced motion during playback and reload. The live form should be immediately available. Try `index.html#act-hero` and a lower chapter link with motion enabled. Neither should autoplay.

## Prompt interaction

- Leave `index.html#act-hero` untouched for one lap. Watch the blue lead traverse both long edges and both bends with no visible color seams. Focus midway through a bend and check that the light continues from that spot. On send, the lead should still be visible as it rounds the right end.
- Type “Help me imagine Alaska”. Check that the last few letters pick up the rose-to-violet shift. Move the caret and select text. Check the gradient after scrolling a long line horizontally. Tab from the input through the microphone, the bars and Send. Try the bars with an existing draft, cancel, then let the next exchange finish. Both paths should preserve the draft.
- Go to `index.html#act-hero`. Focus, start typing before the rim fades and pause. The text should stay sharp. The field should settle, resume with the next edit and warm up when text is removed. Confirm that reduced motion paints stills.
- At 320 and 390 CSS px, tap the microphone. Stop once, then wait for a full voice example. Check that the plus remains fully visible and the form stays horizontally centered through both cycles. The example should be editable and unsent. No microphone prompt should appear.
- Try spaces alone, rapid edits and a 240-character draft. Compose Chinese text, use Enter to confirm a candidate and Escape to cancel composition. Neither should submit a partial question. Press Enter after committing the text to send.
- Send a question, then try Stop, Escape and typing before the answer arrives. Wait two seconds after each interruption. No cancelled answer should reappear. Try a second preset while the first is pending. Dismiss the answer. The field should regain focus and keep the most recent draft.

## Limitless v42 opening, dot motion, edge light and afterglow

- Open `index.html#preloader` with and without WebGL2. Check that the entire 16:9 surface stays in frame above the controls, including at 320 px wide. Play through F179 → F0 in **Full 6s** and F179 → F131 in **Impact** at each speed. Switch tabs, return and check for a jump. Escape closes the preview. **Replay opening** in the first act plays the public version once.
- In **Full 6s**, check that F0 is dark. The first yellow tip holds on the left as the reveal travels right. At F13 the outline is still hazy. By F50 the edges have resolved. Return to F4 after F126 to check that the descending texture does not leak into the reveal.
- At 1920 × 1080, use x = 770–1159 and y = 0–849 for F78–122. Select pixels whose largest RGB channel exceeds 79. The midpoint of the first and last selected rows should be near y = 540 at F78, 625 at F98, 427 at F103, 332 at F104 and 131 at F112. Track the blue tip past the apex. The rotation continues as the vertical motion slows.
- Inspect the yellow tip at F125 and the white core at F130–132. In x = 766–1165, weight each pixel by the positive part of its smallest RGB channel minus 155. The weighted vertical centers in the film are about 673, 841 and 918 px. At F131 and F132, switch to **Impact** while paused. Only the falling light should disappear. The two ranges must render the same pixels for F133–179.
- Pause at F138, step one frame with ← or → and check that returning to F138 produces identical pixels. Drag to either end and step beyond it. The slider should stop at that endpoint. With **Lighting** off, the rows still compress and relax. With reduced motion enabled, opening the preview should show F138 until playback is requested.
- With **Diamond** on, inspect the bright right slope at F138. The tiny marks have four points with subtly concave sides. Toggle to **Circle** and back. The original pixels should return, the playhead should stay at F138 and the light setting should be unchanged. Repeat during playback to check that the wave continues.
- Step through F132–136 with **Edges** on. Green splits at the base into a warm left shoulder and a cool right shoulder. Red and blue lead the turn into the corners. At F138 blue reaches halfway up both sides. At F144 the lower corners darken while the sides are still lit. By F149 the side bands have cleared, leaving a faint light at the floor.
- With **Glow** on, step from the dark center at F133 to the cyan arc at F134 and the white flash at F136–137. Look for marks shining through the blue haze. The bright area should sink toward the center, with a dim crown above it. From F150 through F179, inspect the moving staggered points on the lower rim and the reflection spreading underneath. Toggle **Glow** off and on while paused. The frame number must stay fixed and repeated draws must produce identical pixels.
- For a film comparison at 1920 × 1080, crop x = 680–1239 and y = 185–779. Compute luma as 0.213R + 0.715G + 0.072B. Weight each pixel by the positive part of its luma minus 60% of the crop’s 99.7th percentile. The weighted center of the original is near (957, 401) at F134, (961, 478) at F137, (955, 539) at F150 and (956, 532) at F179. Compare the rim texture separately at high magnification.
- Turn **Glow** off for the remaining checks. Toggle **Edges** off at F138. The field should match the previous diamond pass with no change in shape, playhead or dot lighting. Toggle it back and check that repeated seeks never accumulate extra light.
- Step through F133–136 with **Lighting** off. Both lower flanks should turn upright as they separate. With lighting on, look for a steep right highlight at F134. The left side sweeps farther outward and catches light along the edge as the wave rises. Check that the crest blends into the upper arc without a corner or abrupt jump at F138.
- Check the travel of the wave independently of the center glow. At native size, omit the middle strip from x = 688 to x = 1231. Count blue-channel pixels exceeding the mean of the four samples three pixels away on the axes by more than 20. The bottom, middle and top thirds peak near F135, F138 and F141 respectively. By F150 the lower edge is nearly dark.
- At 1920 × 1080, sample 160 × 160 windows at (880, 580), (1490, 430) and (1720, 660). F138 contains about 144, 167 and 202 visible peaks. Median nearest-neighbor distances are 12.73, 12.04 and 9.90 px. Compare bends and gaps in addition to these numbers. The third patch has the highest density and the second is brightest.
- For a raster check, use 0.6 green + 0.4 blue on the 0–255 scale. Count 3 × 3 local maxima exceeding the mean of the four samples three pixels away on the axes by more than 15. Resolve ties consistently. The automated geometry check uses unlit point centers before rasterization.

## Procedural studies

- Open `skills/google-ai-era-design/assets/studies/index.html#F938`. Step to F939 and back. Select a different chapter, jump by cue, change speed during a loop, turn the loop off and run past the end. F3000 stays black. F0 and F3000 clamp on an extra step. A seek back to F938 must reproduce the original pose.
- Load a local film and scrub rapidly. Pause and check the right-hand video catches up. Remove it, reload the same file and try an unsupported file. A different duration should give a warning. Check offline operation with the network disabled.
- Compare F389/390 and F406/407 for the opening, closure and first satellite. Inspect the F938/985 folds at native size. On a 1920 × 1080 canvas read the top 396 rows and count pixels with red above 12. The reference is near 21% in both frames. Check the concave silhouettes and dark gaps separately.
- Average green in rows 536–543. Find the final columns at or above 172 and 33. Their difference should be about 34 px at F1328 and 68 px at F1349. Inspect the opposite edge and the cap junction visually. A uniform blur is a failure even when one measurement agrees.
- Check the right-to-left voice handoff, local selection, order of conversation states, F2542 cut back to a partially drawn smile, 13 rapid icon cuts, and the resting G through F2939.

## Interactive prototype

1. Open `index.html`. Focus the input, pin and unpin the field, submit two different samples in rapid succession and dismiss the response. Only the most recent answer should appear. Check keyboard focus and a long unbroken prompt.
2. Switch Borealis modes and the cadence controls. Replay Gmail, reset during transcription, then wait beyond the original completion time. The greeting must remain. Replay to completion and check the review, scan, answer and sources occur separately.
3. Open the composer and use Escape. Start an automatic lasso and immediately draw a manual one. Its bounds must persist. Change the intensity with Home, End and arrows. Check that the selected control owns the highlight.
4. Switch to Tint and inspect the blue pill. The readout should end at `#99c2ff`. Return to Hue shift, then inspect again. Replay the ring twice. Drag a sphere and verify the clipped duplicate follows. Separate all four pairs and check that contact colors disappear.
5. Switch Original → Grayscale → Silhouette. The Docs rules disappear into the black page. The Maps opening still reveals the background. Compare the grid with the selected mark and change the selection by keyboard. Return to Original, trigger the icon wave and use Enter on the Chat card. Start the type timeline and manually select a step. Check X-Ray labels after resizing. Replay the finale and move the pointer away. The G must settle.
6. Start and stop the full story before a delayed step. Repeat with WebGL disabled and reduced motion enabled. Check 320, 390, 768, 1024 and 1440 CSS px widths, visible keyboard focus and the console. The demo's on-demand studies may jump to a resting pose in reduced motion. The separate film player only runs on explicit play.

## Conversation in light

- In `index.html#light-in-motion`, pause and resume each group with the keyboard. On re-entry, the entrance can play again. Check that a drafted question survives. Confirm that a hidden tab and an offscreen scene stop drawing. Change reduced motion while playing and verify that only stills remain.
- Observe two complete rim or focus cycles. The word “Generating” holds, the keyboard stays up and packing rows remain legible. In the editable mobile form, try example insertion, typing, submitting, cancellation, and composition during a voice preview. A late preview must never replace a newer draft.
- Allow the itinerary to reach 100%, stop on the check, then replay. The study renderer ends its evidence at F1667. The product demo continues independently. Confirm that animation cannot move the controls or hide their focus indicator.
- Inspect every frame of the requested intervals in [Motion in products](../skills/google-ai-era-design/references/motion-in-products.md) using the authorized v32 source. Track the crop through pans, compare equal scales, and separate the artwork check from live HTML and accessibility checks. Keep local film and comparison captures outside version control.

## Tour and interactive examples

1. Load the root page at normal speed. Follow the opening through the prompt, the trip, Search, voice, selection, mail and the finale. Check that Skip continues, Stop tour ends it, and Replay opening plays only the introduction. Try a chapter link and reduced motion separately. Neither should start scrolling automatically.
2. Compare the last held and first moving prompt frames at 390 and 1440 px. Focus before release and send directly from rest. Check for a jump in position, a duplicated highlight or a flash of the unlit outline. Take over with a wheel, keyboard or pointer mid-tour. Wait past the next scheduled step to check that no draft or scroll position changes.
3. At F763–824 follow the widening button, the left edge at F778, cyan at F782 and the return to a dark fill. Check the stroke against the moving fill. Inspect the label and badges separately. Extend playback through another wash. Check that waiting never replays the initial tap.
4. Set the trip length and departure time, add an activity, check a packing item and open the itinerary. Verify the downloaded text against the edited values, then reload to check the reset. Try the phone keys and native text entry. Stop and resume the task, drag the focus controls and open the watch detail.
5. Close AI Mode with Escape, reopen and submit the retained query. Watch the speech rim traverse all four sides and return to its starting point. Check stop, restart and send. Draw successive loops around the lights, trees and hiker. Cancel a touch gesture, retry, reset and use the keyboard alternatives. Check that Live follows the chosen part of the picture.

## Standalone skill

In the [caption editor](../skills/google-ai-era-design/assets/guide/index.html#19-revision) select 00:04 by keyboard. Edit the sentence and compare Current with Draft. Export before applying, switch studies and return. The draft should survive and the first file should contain the original text. Apply and export again. Compare the two SRT files. Only the second caption should differ. Check cancel, undo and a second edit after undo. Switch UI language without changing the authored captions. Reload to start fresh.

Extract the skill archive outside the checkout and disconnect the browser from the network. Open `assets/guide/index.html` directly. Switch language, inspect each board, play a linked cue, and return to the board. Check a narrow screen and a keyboard-only pass. The opening button for F131 should seek to the landing. The generation button for F782 should seek to the blue exposure in the other player. Check that switching studies releases the previous player. Direct links to either player must work independently.

In [Icon anatomy](../skills/google-ai-era-design/assets/guide/index.html#20-icon-anatomy), hide the waveform. Drag each sheet, then move one axis by keyboard. The highlighted corner should match the dashed rear outline. Compare softness 0 and 3. Separate fully and check the front for residual light. Restore the prior offsets, switch language and verify the three badges. Toggle light paper and silhouette, reset, then repeat with reduced motion. The guide line must stay out of the badge samples.

## Soundscape mixer

Open [声屿](../examples/soundscape/index.html) offline. Enter `夜行列车、细雨和钢琴`, submit, cancel before the spark lands, then submit the retained text. Three sliders should appear. Start playback and adjust 细雨 to 30%. Save with the heart, switch scenes, reload and reopen the mix through 收藏夹. Check the saved row and the slider. If storage is unavailable, check the in-page notice and recall the mix before reloading.

Pause audio and check that the meter clears while the background keeps drifting. Enable reduced motion and check that the folds stop. Repeat on a phone and with the keyboard. A failed attempt to start audio should keep the mix and offer a retry.

## Single-file exports

Run `node scripts/build-standalone.cjs`. Copy each HTML file from `tmp/standalone/` to its own empty directory. Disconnect the browser and repeat the guide and mixer checks above. The exported guide starts in Chinese and must seek to the selected frame in both players. Neither page should request a sibling file.
