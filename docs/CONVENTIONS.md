# Existing conventions

Static discovery order is `.commitlintrc.json`, `commitlint.config.json`, then `package.json#commitlint`; multiple candidates produce a warning. Only inline declarative `type-enum`, `scope-enum`, `header-max-length` with `always`, and `scope-empty` with `always`/`never` are imported. Rule levels 0/1/2 mean disabled/warning/error. Project policy is checked in addition to those rules, never weakened by request preferences.

Executable JS/CJS/MJS/TS and unsupported YAML configurations are detected but not evaluated. Extensions, custom parsers, functions and other rules are not silently approximated. Diagnostics identify skipped fields; full external validation remains necessary for configurations that use them. No dependency is installed or configuration code executed.

`context --history` collects at most 20 recent subjects internally and emits aggregated types/scopes only. These are untrusted style hints, not policy or evidence of the current changes. Empty histories work without a first commit. Branch names do not establish issue-closing intent or breaking changes.

The message checker validates project policy and supported imported rules. It remains a structural validator: language, verb mood and factual accuracy require agent evaluation. `!` and `BREAKING CHANGE:` are accepted, but the agent must establish actual incompatibility and describe migration impact. Issue-closing trailers require user intent.
