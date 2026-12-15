# Give the live prompt a continuous response to input

Status: closed
Labels: enhancement, ready-for-agent
Type: prototype
Blocked by: 05

Preserve the approved fullscreen opening and resting prompt. Work on focus, editing, submission, cancellation and return to editing. Reuse v32's short perimeter trace and the changing spark field. Retain the offline demo and include touch, keyboard and reduced motion. Record transferable observations.

## Answer
The native form retains focus and draft through a single perimeter pass, an edit-driven dark spark field and cancellable sample answers. The local voice example hands control back to the visitor before sending. See docs/prompt-interaction.md for timing, reference boundaries and lessons for the skill.

## Closing note
24fba9c introduced the interaction. The follow-up smooths the answer layout, keeps the trace through a portrait resize, tapers the waveform, and adds regression coverage. All 35 Node tests passed. The offline file passed Edge checks at 320, 390 and 1440 CSS px, including simulated composition, keyboard-only operation, rapid changes and replay. Physical mobile keyboards and platform IMEs still need a real-device check.
