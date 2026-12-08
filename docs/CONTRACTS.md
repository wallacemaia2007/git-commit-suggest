# Command contracts

All paths in context selections are literal and relative to the Git root. Read commands never stage, commit, open configuration or change preferences. The installer retains its no-command behavior; unknown commands fail without installing.

New machine-readable reports use `{schemaVersion: 1, ok, diagnostics, data}`. Each diagnostic has a stable `code`, `severity` (`error` or `warning`) and `message`; `path`, `field` and `line` are optional locations. Consumers use codes, not translated text. JSON goes to stdout; human diagnostics go to stderr. No raw configuration values or suspected secrets belong in diagnostics.

The existing context v1 retains its top-level fields. Additive fields are compatible; removing or changing their meaning requires a new schema version. Context exits 0 for success including empty selections, 1 for errors and 2 for unresolved conflicts. Other commands exit 0 for success or warnings and 1 for invalid input, failed checks or operational errors.

Configuration resolution, context collection and semantic generation remain separate. A valid message format does not prove factual accuracy. A complete context does not prove that tests ran. The agent owns semantic grouping and writing; local helpers own deterministic checks.

Compatibility baseline: personal config version 1, default 2–4 bullets, subject-only opt-in, both body separators, staged-first selection, literal paths, stdin validation, symlink execution and installation routing. These behaviors must remain covered by tests throughout the evolution.
