# From the opening to a live question

Open the [prompt](../index.html#act-hero) and type “Help me imagine Alaska” with a pause after “imagine”. Look for the change in the background when the last word arrives. Press Enter and interrupt it by editing the question. The text stays under the same caret.

## What carries across

The [film notes](../skills/google-ai-era-design/references/energy-and-cadence.md) describe three separate shots. The first has a thin traveling rim and a warm return under the left bend. The second shows a dark, uneven fabric of sparks that goes from rose to violet. In the third, speech grows from a row of dots. The demo connects those shots to user actions. The following timings are choices for this page.

| Action | Visible change | What ends it |
| --- | --- | --- |
| Focus | Pick up the light at the left bend. Send the bright edge across the top while the dark texture comes up behind it. | The edge fades in 860 ms. The folds settle by 1.12 s. |
| Edit | Each edit nudges the same folds. Longer questions bring more violet into the lower band. Deletion brings warmth back. | After 520 ms of quiet the field holds still. |
| Send | Start beside the action button, cross the lower edge, turn up the left side and travel along the top. Keep the original question and show Stop. | The single pass lasts 1.08 s. The local example answers after 1.15 s. |
| Stop or edit | Remove the trace and cancel the pending example. Keep the draft and the current folds. | A small amount of drift settles over 450 ms. |
| Try voice | Grow a wave from the right. Let its ends fall back into small dots while the center carries the rhythm. | After 2.16 s, place an editable example in the field. The visitor decides whether to send it. |

## Decisions worth reusing

- Keep the native control in place. Restrict the opening blur to the empty hint. Reserve one space for the voice, send and stop controls so the first keystroke leaves the text origin alone. Leave Enter and text selection with the browser during composition.
- Give the edge and the field separate clocks. [PromptMotion](../prompt-motion.js) samples the current pose before changing a target. A burst of typing can arrive halfway around the bend. The trace finishes once while the folds keep moving. With reduced motion, paint the destination and stop.
- Let the glow spill beyond the control. Clip the surrounding scene without making it scrollable. On a narrow display, compare the center of the form with the viewport after tapping the rightmost control. The document can have the right width while its inner scene has shifted sideways.
- A short answer can finish moving too early when animated against a fixed maximum height. Animate a grid row from zero to its content height, then allow the inner answer to scroll if needed. Check the first few frames of both opening and closing.
- An action that can be interrupted needs a real exit. Cancel pending work when the question changes. Keep focus in the current task and check that an old answer cannot reappear later. The sample voice and answers run locally without microphone access. A connected product would need to tie these transitions to actual recording, request and cancellation events.
