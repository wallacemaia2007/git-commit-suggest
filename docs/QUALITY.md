# Quality measurement

Metrics are local, reproducible calculations from evaluated cases. `evals/metrics.mjs` emits JSON; `evals/report.mjs` emits Markdown from the same report. No automatic telemetry, provider dependency or source upload is implemented.

| Indicator | Numerator / denominator | Evidence |
| --- | --- | --- |
| Acceptance without edits | Human accepted / human accepted+edited+rejected | Identified human decision only |
| Human correction | Human edited / human decisions | Identified human decision only |
| Structural validity | Structurally valid / executed messages | Deterministic checker |
| Classification accuracy | Allowed type / executed messages | Curated plausible types, including ambiguity |
| Critical invented facts | Independently reviewed messages with invented-fact findings / independently reviewed messages | Explicit evidence-linked review |
| Selection fidelity | Independently reviewed messages with full selection score and no outside-selection finding / independently reviewed messages | Explicit review |

Each ratio includes numerator, denominator, rate and evidence source. Zero denominators yield `null` / “Not measured”, never a perfect result. Planned, executed, missing, reviewed, human-decided, edited and rejected counts remain separate. Agent self-review does not count as independent review; independent-agent review does not count as human acceptance. Negative cases are included in JSON and Markdown.

Targets remain proposals: acceptance ≥90%, structure 100%, critical invented facts 0%, classification ≥95%, human correction ≤10%, selection fidelity 100%. `targets.met` is null when unmeasured. A critical finding blocks the corresponding message regardless of weighted score. Weighted reviewer scores are not acceptance rates.

```text
node evals/metrics.mjs .local/C-report.json --out .local/metrics.json
node evals/report.mjs .local/C-report.json --out .local/report.md
```

These are source-checkout maintainer commands using an actual evaluated report you generated; detailed run outputs and generated reports remain in ignored local storage. The npm package excludes evaluation tools/data. The first local A/B/C trial has no human decisions, so both human rates remain unmeasured. See [BENCHMARK.md](BENCHMARK.md) for the public aggregate summary, sampling, model/settings and repetition limitations. Do not present the internal reviewer pass rate as “accepted by developers”.
