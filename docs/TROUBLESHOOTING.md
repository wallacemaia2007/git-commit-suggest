# Troubleshooting

| Symptom | Check / action |
| --- | --- |
| First use asks for mandatory setup | Check the selected installed copy. The current implementation uses defaults in memory; an older copy may still have the gate. Use doctor and update through the original installation method. Metadata was reset to 1.0.0 during polish, so inspect helpers rather than inferring behavior from the version alone. |
| Invalid personal JSON or values | Reading will not repair it. Keep a backup, then explicitly reset with configure --defaults and reapply wanted settings through --set. No automatic overwrite occurs. |
| Browser unavailable | Suggestions do not require it. Use configure --terminal or --set only when customization is requested. |
| Git error | Run context inside the intended working tree. Errors are not empty selections or missing setup. |
| No changes | Check --source and paths. Staged-only empty selections do not include unrelated unstaged work. |
| Unresolved conflicts | Context exits 2 and reports paths without conflict contents; resolve before suggesting. |
| Unknown --mode or --format | The CLI may route to an outdated installed copy. Update it; help and doctor explain routing. |
| Works at the root, fails in a Windows subdirectory | Update to the path-canonicalization fix; aliases, junctions and Git-root spellings must refer to the same physical directory. |
| Long/truncated diff | Narrow literal paths after -- or increase both --max-chars and --max-file-chars. Do not infer unread behavior. |
| Plan is stale | Recollect and review selection/units. Store the plan outside selection; never just replace its snapshot ID. |
| JSON check has no message | --json alone is a validation report. Add --format json for data.message; invalid messages are not serialized. |
| Detailed mode lacks enough facts | Do not pad. Obtain a request-only preference adjustment or more evidence. |
| Benchmark comparison exits 1 | Check completeness, group IDs, fingerprints, reviews and model/settings. The recorded local trial intentionally reports unknown model/settings. |
| Node 24 test counts missing from a parser | Use node --test --test-reporter=tap when collecting machine-readable counts; the default reporter differs from older Node versions. |
| Repository validation reports a stale SKILL.md/reference | Edit the canonical skills/git-commit-suggest source and run npm run sync, then npm run validate. Do not repair generated root copies by hand. |
| Repository validation reports a missing README file | Check the local Markdown link, HTML src/href or same-repository media URL against the source tree. The optional lychee workflow checks external URLs separately. |
| Expected dash line is rejected or required | Inspect effective bodySeparator. blank omits the standalone dash; dash requires it after the subject's blank line and before details. Match context/check request overrides. |
| Breaking change needs a migration | Include ! after the type/scope and a separate BREAKING CHANGE: footer. Structural validation does not prove incompatibility; see the guide below. |

Direct helpers are available at `<skill-dir>/scripts/` without installing the optional npm CLI. `configure --print` inspects personal settings; `configure --effective --json` explains project/request provenance; `doctor --json` diagnoses copies without repairing them. Full [contracts](CONTRACTS.md) and [compatibility evidence](COMPATIBILITY.md).

Install the complete canonical skill folder; the root SKILL.md is a generated reading copy and does not contain runtime scripts. See [breaking-change messages](BREAKING-CHANGES.md) for migration trailers and [configuration](CONFIG.md) for the actual defaults. Personal config.json is optional and is never edited manually or committed.
