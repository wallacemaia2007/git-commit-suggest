# Migration to 1.3

Existing personal config version 1 remains valid and keeps its saved values. Defaults remain English, a 72-character subject, 2–4 bullets, optional scope and a blank separator. Do not edit the personal config manually; use the existing configure script. New project preferences are optional and do not silently complete personal setup.

Create project preferences with `config --init --project`. Inspect provenance with `config --effective --json`; the result is in `data`. Root project preferences override personal presentation preferences. Temporary presets/request settings override presentation only; mandatory project policy and imported rules still apply.

`check --ci` explicitly ignores personal settings and uses project/default settings. Without agent/global selection, the npm CLI uses its bundled helper in this mode, so pipelines do not require a separate skill installation. Pin the npm package version after publication. Read-only help, checks, context and doctor commands never open setup automatically.

Context v1 gains additive fields for configuration origins, convention hints, coverage, per-file budgets, snapshots and units. Paths after `--` remain literal, not globs. Scope mapping patterns support globs separately. The default per-file cap is now 8000 characters; raise `--max-file-chars` and `--max-chars` together for a complete large-file view. Partial hunk previews are not patches to apply.

Static commitlint compatibility is intentionally limited to documented inline rules. Custom parsers, executable configs and extensions remain external validation responsibilities. Warnings report those gaps. The checker still does not judge language, imperative mood or factual fidelity.

Plans use current unit IDs and snapshot IDs. Store plan artifacts outside the selection or in ignored locations. Recollect and review after any change; do not edit only the snapshot to force acceptance. Explicit exclusions remain visible as partial coverage.

Use `doctor --json` to identify outdated installed copies, then update through the installation method already used. Package/manifest version 1.3.0 is prepared locally; publication, remote CI and platform checks must be reported separately from local validation.
