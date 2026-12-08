# Local execution demonstration

[Watch the 20-second WebM](demo.webm) · [Poster](demo-poster.png)

The recording shows an isolated manual installation of the complete skill, a new source file, context collection, a compact validated suggestion, explicit Portuguese customization and validation of the translated suggestion. Node and Git execute the actual helpers in temporary repositories. The viewer is a recording aid, not a shipped product interface.

The suggestions were authored by the agent before recording. No live model API call or external-agent activation is shown. Output appears after successful helper execution; failures would stop the demonstration. Nothing in the user's checkout is staged, committed or configured by the demo.

Source change: `export function timeout(options = {}) { return options.timeout ?? 1000; }`.

Commands executed include `prepare-context.mjs --mode compact -- src/timeout.mjs`, `check-message.mjs --mode compact --format text` via stdin, and `configure.mjs --set language=pt-BR` in the temporary installed copy only. The first context call verifies that personal config remains absent. Detailed execution logs remain local and are not distributed.

Recorded and rendered locally with Capture/Cirro on Windows. Final media: VP9 WebM, 1140 × 760, 30 fps, 601 frames, 20.033 seconds, 534098 bytes, silent. Capture targets only the owned demonstration window. The continuous edit preserves execution order at 1× speed and adds no fabricated input events. Keyboard/pointer journaling was unavailable, so there are no synthetic input badges. Decoded source frames at 4/9/18 seconds and final encoded frames at 4/19 seconds were visually reviewed for legibility and private content. Earlier capture setup failures are separate from product test results.

This is reproducibility evidence for helpers, not a measured onboarding time or proof of acceptance inside every supported agent. The under-one-minute onboarding goal remains unmeasured.
