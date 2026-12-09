# Writing evaluation

## Manual reference pairs

[cases/](cases/README.md) contains ten synthetic `.diff` / `.expected.md` pairs for manual or agent review in English and Brazilian Portuguese. They have **no automatic runner**. Expected wording is illustrative; review factual fidelity and use matching request-only preferences for structural checking. The empty-diff case expects a notice rather than a commit message. These pairs are distinct from the existing automated tools described below, which remain available.

## Existing evaluation tools

`cases.mjs` supplies 24 independent requests, resolved preferences and selected Git evidence. `expectations.mjs` is for reviewers only. Cases cover six languages, factual accuracy, selection boundaries, grouping, optional bodies, breaking changes, untrusted diffs, incomplete context, empty selections and conflicts.

Give an evaluator the skill instructions, needed references and exported raw cases only. Ask for `{metadata, responses:[{id,action,messages,note?,groups?}]}`; actions are `suggest`, `empty`, `blocked`, `needs-context`. Use a fresh independent pass, an isolated workspace and the same inputs for baseline and candidate. Record actual model information when available; otherwise say `not exposed`. Never infer settings or model identity. This evaluates writing from supplied evidence, not end-to-end setup or context collection.

Run `node evals/evaluate.mjs <run.json>` for deterministic property checks. Missing, duplicate and unknown responses are visible; missing cases cannot pass. Structural validation does not replace manual review. Manually review fidelity, classification, usefulness, concision, selection, grouping and language. Record concrete findings per scenario and distinguish reviewer judgment from automatic checks.

Baseline/candidate comparisons require identical inputs and task instructions. A single run can expose regressions but does not establish statistical superiority; production model evaluations should repeat the same cases with recorded settings. Release gates require no critical factual/selection violations in executed cases, no regression from the baseline and no missing cases. No API key, model provider or paid evaluation is invoked by the checker.

## Response protocol

When asking for JSON responses, provide the full response schema to the writer: {metadata,responses:[{id,action,messages,note?,groups?}]}. For split requests, groups use {objective,paths:[literal selected file paths]}; messages remain a parallel ordered array. This is a transport contract, not reviewer expectations. Do not hide required field names from the writer and then score alternate names as semantic errors. Original cases, expectations and archived responses remain unchanged.
