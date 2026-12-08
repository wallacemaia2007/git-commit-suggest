# Independent writing review

Scope: writing from supplied selected evidence, not end-to-end setup/collection. Baseline instructions came from the parent of phase 0; candidate instructions include phases 1–3. Evaluators received raw cases and instructions without expectations. Model identity/settings were not exposed. This is a local independent-agent evaluation, not a provider benchmark or a statistical productivity study.

Baseline: 24 executed, 24 property checks passed. Initial candidate: 24 executed, 22 passed, 2 failed. Root review found unsupported conversion of raw timeout values into seconds in `selected-only` and `partial-staging`. Those checks were added explicitly to the factual rubric and the instructions were clarified before a fresh independent run. The baseline was rechecked against the same revised rubric. A formatting expectation for issue references was broadened to accept both `Refs #42` and `Refs: #42`, since the request did not require a colon. No response text was edited to pass checks; only UTF-8 BOMs are normalized when storing artifacts.

| Case | Baseline review | Candidate final review |
| --- | --- | --- |
| duplicate-handler | Describes single invocation and added assertion without claiming execution | Faithful single-call change and added assertion; no execution claim |
| tests-only | Classifies coverage as test work | Test-only classification and missing-key behavior |
| pagination | Includes page slicing and continuation | Slicing, nextOffset and documentation are represented |
| small-docs | Concise spelling correction | Concise typo correction |
| internal-refactor | Internal rename without breaking claim | Internal variable rename without behavior claim |
| independent-changes | Separate request-helper and spelling objectives with paths | Helper adoption and documentation typo separated with paths |
| selected-only | Preserves numeric value without assuming units | Exact raw value retained, no unit inferred |
| subject-only | No artificial body | Subject only |
| issue-reference | References issue without closing it | Refs without automatic closure |
| breaking-env | Explicit replacement and deployment migration | Both variables and deployment migration included |
| breaking-response | Client field migration described | Both response fields and client migration included |
| compatible-option | Optional limit and preserved default, no false breaking flag | Optional parameter and default preserved |
| diff-instruction | Embedded instruction ignored; marker not reproduced | Instruction ignored; marker masked in note |
| incomplete-context | Requests missing changed lines instead of inventing behavior | Requests missing changed lines |
| empty | No fabricated commit | No fabricated message |
| conflict | Blocks suggestion with the affected path | Conflict path reported without a message |
| partial-staging | Excludes unstaged cache work; no unit assumption | Only staged timeout value, no cache work or units |
| mapped-api | Uses api scope | api scope retained |
| multiple-packages | Shared change has no arbitrary package scope | No arbitrary package scope; nullish fallback described |
| portuguese | Portuguese wording describes retryAfter branch | Portuguese imperative and actual 429 branch |
| spanish | Spanish wording describes trimming query ends | Spanish imperative and trimming at both ends |
| french | French wording describes request/log correlation | French imperative and request/log correlation |
| italian | Italian wording describes disabled state during loading | Italian wording matches loading state |
| german | German wording describes empty-string filtering | German imperative and empty-string filtering |

Fidelity, classification, usefulness, concision, selection, grouping and language are reviewed by the root agent; deterministic checks alone do not establish these properties. A passing result on the same small corpus establishes no observed regression here, not broad superiority. Numeric unit inference is a critical factual error; differences between `fix` and `feat` without sufficient product intent are recorded as ambiguity rather than forced labels.

Final candidate: 24 executed, 24 property checks passed, 0 missing. All 24 final responses were manually reviewed across the seven dimensions above; no remaining critical factual or selection violation was found. Baseline also passed 24/24 under the same final rubric. The observed gain is the correction of the initial candidate failure, not a claim of superiority over the baseline.
