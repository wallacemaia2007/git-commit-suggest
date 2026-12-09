# Migration from v1.3 to v1.4

No personal-config schema migration is required: configVersion 1 remains supported. New installations without config use English, 72 subject characters, 0–4 details, a blank separator and optional scope in memory. First use does not open a browser or write preferences.

Existing complete or valid partial version-1 configurations preserve saved choices and use historical missing-field defaults (2–4 details). A valid incomplete setup is readable and diagnosed without marking it saved. Invalid JSON, unsupported versions, malformed containers or invalid values fail with sanitized diagnostics and are never silently replaced. Use the configure script for deliberate changes; never edit personal config by hand. Explicit `--defaults` resets to the new profile. Canceling customization does not save.

Explicit `check --ci` continues to ignore personal preferences and use historical 2–4 defaults, then project and request presentation settings. This protects existing hooks and CI. Configuration precedence remains defaults → personal → project → preset → request; mandatory project policy and supported conventions still apply.

New `--mode compact|standard|detailed` selects presentation independently of execution mode (`interactive|ci`). Compact uses 0–0 details, standard preserves resolved preferences, detailed uses 2–4. Existing `--preset` remains available; do not combine it with `--mode`. Pass the same overrides to context and checker. Neither persists.

The default message remains plain text. `check --json` still returns a validation report; `check --format json` adds the validated structured message at `data.message`. Explicit `--format text` emits validated message text. Context schemaVersion 1 and existing checker exports remain compatible; metadata fields are additive. See [output formats](../skills/git-commit-suggest/references/output-formats.md) and [contracts](CONTRACTS.md).

Update outdated installed copies using the same installation method, then run `doctor --json`. Windows path aliases are canonicalized during ancestor lookup. The behavior checkpoint was prepared locally as 1.4.0-rc.1. Repository polish reset package/plugin metadata to the requested 1.0.0 while retaining that implementation; this does not revert runtime features or establish a release. The candidate is for review only; hosted CI, real agent acceptance, controlled benchmark metadata and publication are separate gates. See [compatibility](COMPATIBILITY.md) and [installation](INSTALLATION.md).

## Existing v1.3 features retained

Project preferences, provenance, mandatory policy, declarative commitlint rules, budgets, coverage, partial staging, snapshots and verifiable commit plans remain available. Paths after `--` are literal. Executable commitlint configs/custom parsers are not executed; warnings describe unsupported rules. Store plan artifacts outside the selection and recollect after changes. Language, imperative mood and factual fidelity remain agent responsibilities.
