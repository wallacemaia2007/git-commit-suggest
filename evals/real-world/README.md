# Real-world benchmark corpus

The initial corpus contains **80 real selected-file changes**, ten each from Java/Spring Boot, Angular, React/Next.js, Node/Express, Python/Flask, Docker/CI, Nx monorepo and pytest documentation/tests. Each case pins the actual source revision and parent, complete selected-file patch, content hash, eligible license and license/notice copies verified at that revision. See manifest.json and each case.json. Original commit summaries are reviewer references, never gold answers or writer input.

Sources: spring-projects/spring-boot (Apache-2.0), angular/angular (MIT), vercel/next.js (MIT), expressjs/express (MIT), pallets/flask (BSD-3-Clause), docker/build-push-action (Apache-2.0), nrwl/nx (MIT), pytest-dev/pytest (MIT). The copied excerpts retain their upstream licenses, not the root project's MIT license. Exact source links and license notices accompany every case. No private project was used.

Selection is deliberately bounded: one complete selected file per commit, usually a small patch. This is not a representative sample of all production changes, large cross-package migrations or full-commit complexity. Documentation within source and test-only changes are retained because they expose unsupported behavioral claims. Marker screening is not a guarantee that every possible secret pattern is detectable.

The last two cases per category were reserved before benchmark-driven instruction tuning: 64 development and 16 holdout. Instructions must not be tuned using holdout responses or expectations. Independent-agent curators wrote expectations from raw diffs without original summaries; this is not human ground truth. Record later human disagreements instead of silently changing expectations to improve a candidate score.

## Reproduce

```text
node evals/runners/export-cases.mjs --split all --out /outside/writer-input.json
node evals/runners/evaluate-run.mjs run.json --out report.json
node evals/runners/compare-runs.mjs A.json B.json C.json --out comparison.json
```

Export includes only IDs, selected paths/source, diff and identical resolved preferences. Expected facts, allowed types, forbidden claims, original messages, holdout labels and licenses are not writer hints. Keep reviewer files separate. No runner calls a model or uploads data.

Run schema: `{schemaVersion:1,metadata:{group:"A"|"B"|"C",trial,model,settings,inputsSha256,instructionsSha256},responses:[{id,message,review?}]}`. Reviews follow `evals/review.mjs`: identified reviewer kind/id, six dimension scores 0–4, evidence-linked findings, optional humanDecision for human reviewers. Missing/duplicate/unknown responses fail; unreviewed responses cannot establish semantic success. Facts are reviewer guidance, not regex semantic scoring.

Groups A/B/C use generic instructions, pinned v1.3 instructions and pinned v1.4 development instructions. Record prompt hashes and model/settings honestly; unknown model/settings make a comparison non-comparable. Three repetitions per group/case are preferred (720 responses). Report actual completed trials and failures; one trial is not statistical superiority. Human acceptance is a separate measurement.
