# Visual regression checklist

Run `node --test tests/motion.test.cjs` first. Then open the files directly from the checkout. Keep captures and optional reference footage outside tracked files. Record the browser, display scale, motion preference and any differences.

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
