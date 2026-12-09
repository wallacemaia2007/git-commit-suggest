# Classification from observable effects

Choose the dominant purpose using implementation and supplied intent, not file extensions alone. Related tests and docs can accompany the same change.

| Type | Evidence needed |
| --- | --- |
| feat | New observable capability or optional public behavior |
| fix | Correction of an established defect or explicit incorrect behavior |
| refactor | Internal restructuring with no intended behavior change |
| perf | Concrete performance-related implementation and a supported claim; measured gains require measurements |
| docs | Documentation/content change without application behavior change |
| style | Formatting only; textual whitespace equivalence is a hint, not proof in whitespace-sensitive code |
| test | Coverage/fixtures without production behavior change; do not claim execution |
| build | Build tooling, dependency or packaging change |
| ci | Automation/workflow change |
| chore | Maintenance without a more precise supported purpose |
| revert | Evidence that a previous change is being reversed |

Types remain English in every language. Apply project policy and supported imported rules. When fix versus feat depends on product intent absent from evidence, use a conservative supported classification or state the ambiguity. Scope describes a clear module boundary; do not force one across packages. `!` and BREAKING CHANGE require incompatible public behavior, with the migration preserved even in compact mode.
