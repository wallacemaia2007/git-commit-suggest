# Structured commit plans

Context changes contain `id` and `units`. Text patches use one unit per complete original hunk; new files, renames without hunks and binary metadata use file units. IDs include source and content fingerprint. Keep staged and unstaged units separate.

When requested, produce JSON with `schemaVersion:1`, `snapshotId`, `selection:{source,paths}`, `groups` and `excluded`. Use the concrete context source (`staged`, `unstaged`, `all`), not `auto`. Each group needs `id`, `objective`, `rationale`, `message`, `units:[unit IDs]` and optional `dependsOn:[group IDs]`. Exclusions need `{unit,reason}`. Every selected unit must appear exactly once in a group or exclusion. Use different hunk IDs when splitting one file across commits.

Save plans outside the selected working tree or in an already ignored directory. Otherwise the new plan file itself changes an all/unstaged selection. Validate with `node <skill-dir>/scripts/check-plan.mjs check --file <plan> --json`. The verifier recollects the live selection and checks freshness, coverage, dependencies, unread content and message format. Explicit exclusions keep the report visibly partial. A stale snapshot requires review, not automatic replacement of the snapshot ID.

Generated/sensitive files remain metadata-only and cannot be assigned as if read. Their fingerprints use index metadata or filesystem metadata, not secret contents; exclude them explicitly. Readable new files are fingerprinted completely even when the preview is short. Validation does not stage or commit anything, nor prove the semantic quality of grouping.
