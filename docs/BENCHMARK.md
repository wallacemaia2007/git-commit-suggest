# Benchmark methodology and first local trial

The real-world corpus has 80 complete selected-file patches from eight public licensed repositories, with ten cases per category. It is separate from the original 24 synthetic scenarios. Case metadata pins source commit, parent, selected path, license/notice sources and diff hash. Excerpts retain upstream licenses. See [corpus methodology in public source](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/evals/real-world/README.md). Corpus/runners are maintainer tools and are excluded from the installed npm package.

Sixteen cases were reserved before response-driven tuning. Raw writer exports omit expectations, original summaries and split labels. Independent-agent curators derived expected facts from raw diffs; these are reviewer guidance, not unquestionable human ground truth. The original commit message is never treated as an automatically correct answer.

## Executed trial

Three fresh writing agents received identical selected evidence/preferences and frozen instructions: A generic prompt; B the v1.3 skill from commit `9576a4193e8304ad96cda7fcc8f41ba462162b20`; C the v1.4 development skill after semantic-validation work. Prompt and input fingerprints are in [the public prompt manifest](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/evals/prompts/manifest.json). Writers did not receive expectations, other groups' messages or original summaries. A separate review pass received anonymized response IDs, evidence and curator guidance, without group identities. A [compact aggregate summary](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/evals/results/v1.4-summary.json) is public; detailed run/review outputs remain local. The aggregate alone cannot be replayed as raw responses.

| Group | Generated | Structure/type checks passed | Independently reviewed | Blocking critical messages |
| --- | ---: | ---: | ---: | ---: |
| A Generic | 80 | 80 | 80 | 2 |
| B v1.3 | 80 | 80 | 80 | 0 |
| C v1.4 development | 80 | 80 | 80 | 0 |

The two A findings are preserved: a comment-only removal described as removal of runtime support, and an unseen helper option described as established path-list behavior. Context/style warnings are also retained. No response was edited to improve its result. There was no observed regression from B to C in this trial; this does not establish superiority over v1.3.

**Comparability gate is not satisfied:** model identity and settings are not exposed by this harness. All agents inherited the session's model, but that is not a reproducible explicit model configuration. `compare-runs` reports `comparable:false`, with unreported-model/settings issues, rather than claiming a controlled comparison. One repetition per group/case was executed (240 responses); three were preferred (720). The remaining 480 preferred responses were not executed. Human acceptance was not measured.

## Reproduction

```text
npm run benchmark:check
npm run benchmark:export -- --out .local/inputs.json
npm run benchmark:evaluate -- .local/C.json --reviews .local/C-reviews.json --out .local/C-report.json
npm run benchmark:compare -- .local/A.json .local/B.json .local/C.json --reviews-A .local/A-reviews.json --reviews-B .local/B-reviews.json --reviews-C .local/C-reviews.json
```

Run these commands from a source checkout, creating the ignored `.local` directory first and supplying your actual generated A/B/C responses and identified reviews. Detailed outputs are not included in a clone or npm package. The internal trial's comparator exits 1 because comparability metadata is unavailable; it is not a hidden passing check. Replay does not generate new messages. No runner invokes a provider or uploads source. To obtain a controlled study, run the frozen inputs/prompts under an explicitly identified model and settings, with repeated trials and separate review. Public CI validates corpus and evaluation contracts without depending on local run outputs.

Limitations: small selected patches, framework/repository sampling bias, many test/docs changes, agent-authored expectations/reviews, one trial, unknown model/settings, no real developer acceptance decisions and no measured productivity gain. Results apply only to the executed selected evidence.
