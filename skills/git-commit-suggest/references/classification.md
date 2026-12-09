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

## Large selections and multiple scopes

After reading enough selected evidence, write the dominant purpose and supported outcomes rather than an inventory of files. A large patch is not permission to assume omitted details. Narrow paths or expand the reading budget when truncation hides the purpose. If one module clearly owns the change and other edits only support it, use that module's scope; otherwise omit scope when policy allows. If policy requires a scope and no valid one is supported, explain the ambiguity instead of inventing it. Independent purposes are candidates for separate commits.

## Breaking changes, merges and empty diffs

A breaking message puts `!` immediately after the type or closing scope parenthesis, followed by the colon, such as `feat(api)!: require cursor pagination`. Include a separate `BREAKING CHANGE:` footer stating the removed contract and how callers migrate. Preserve the configured body separator and keep the footer outside the counted bullets. A rename of a private helper alone does not establish incompatibility.

An existing merge subject describes Git history and should be preserved unless the user requests a rewrite. Do not invent work from that subject when the selected diff is empty. The optional commit-range checker skips merge commits and reports that count; it does not validate their semantic content. Unresolved merge conflicts block suggestions. An empty selection should produce a clear no-changes notice, without a fabricated Conventional Commit.
