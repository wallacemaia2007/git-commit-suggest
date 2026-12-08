# Usage

Personal configuration is optional. Run node <skill-dir>/scripts/prepare-context.mjs in the Git working tree. New users get in-memory defaults without a browser or writes; invalid existing configuration fails with a diagnostic. See [SKILL.md](../skills/git-commit-suggest/SKILL.md).

## Commands

- context --source auto|staged|unstaged|all -- paths...: literal root-relative selections; auto prefers staged within the selection, otherwise unstaged and new files.
- context --preset compact|detailed --set language=pt-BR: temporary presentation preferences; pass the same overrides to the checker.
- check --file message.txt --json: validation report; stdin and positional messages also work.
- check --ci: explicit CI mode, ignoring personal settings and retaining historical 2-4 defaults plus mandatory project policy.
- plan check --file plan.json --json: verify the live snapshot, units, coverage, messages and dependencies. Save the plan outside the selection.
- config --effective --json: inspect values and provenance without writing.
- config --set language=pt-BR / --terminal / local UI: explicit customization; cancellation does not save.
- doctor --json: inspect selected installation, missing helpers and effective preferences without repairing anything.

Context exits 0 for success including empty selections, 1 for errors, 2 for conflicts. Context uses its own JSON v1 structure. Other reports use schemaVersion, ok, diagnostics, data. JSON goes to stdout. Warnings do not fail checks.

Default content budget is 24000 characters, per-file 8000; increase --max-chars and --max-file-chars together or narrow paths. Omissions, truncation and coverage are explicit. Previews cannot be applied as patches; new binary/sensitive/generated entries are metadata-only. Partial staging is never flattened.

The agent must review factual claims, classification, scope, language and grouping. A test file does not prove tests ran. Filename-based omissions do not guarantee secrets are absent. No command automatically stages, commits or pushes. Complete [contracts](CONTRACTS.md), [plans](../skills/git-commit-suggest/references/commit-plan.md), [conventions](CONVENTIONS.md).

## Modes and message output

Use context/check --mode compact|standard|detailed temporarily. Existing --preset remains available; choose one flag. check --format text returns validated text, and --format json adds data.message to the existing validation envelope. check --json alone is unchanged. Read [output formats](../skills/git-commit-suggest/references/output-formats.md).
