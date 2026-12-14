# Visual regression checklist

Run `node --test tests/*.test.cjs` first. Then open the files directly from the checkout. Keep captures and optional reference footage outside tracked files. Record the browser, display scale, motion preference and any differences.

## Limitless v42 dot motion and edge light

- Open `index.html#preloader` with and without WebGL2. Check that the entire 16:9 surface stays in frame above the controls, including at 320 px wide. Play through the F165 → F131 loop at each speed. Switch tabs, return and check for a jump. Escape closes the preview and the first act can reopen it.
- Pause at F138, step one frame with ← or → and check that returning to F138 produces identical pixels. Drag to either end and step beyond it. The slider should stop at that endpoint. With **Lighting** off, the rows still compress and relax. With reduced motion enabled, opening the preview should show F138 until playback is requested.
- With **Diamond** on, inspect the bright right slope at F138. The tiny marks have four points with subtly concave sides. Toggle to **Circle** and back. The original pixels should return, the playhead should stay at F138 and the light setting should be unchanged. Repeat during playback to check that the wave continues.
- Step through F132–136 with **Edges** on. Green splits at the base into a warm left shoulder and a cool right shoulder. Red and blue lead the turn into the corners. At F138 blue reaches halfway up both sides. At F144 the lower corners darken while the sides are still lit. By F149 only the faint floor light remains. The central blue afterglow and falling icon are separate studies.
- Toggle **Edges** off at F138. The field should match the previous diamond pass with no change in shape, playhead or dot lighting. Toggle it back and check that repeated seeks never accumulate extra light.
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
5. Toggle monochrome, trigger the icon wave and use Enter on the Chat card. Start the type timeline and manually select a step. Check X-Ray labels after resizing. Replay the finale and move the pointer away. The G must settle.
6. Start and stop Auto Reel before a delayed step. Repeat with WebGL disabled and reduced motion enabled. Check 320, 390, 768, 1024 and 1440 CSS px widths, visible keyboard focus and the console. The demo's on-demand studies may jump to a resting pose in reduced motion. The separate film player only runs on explicit play.
