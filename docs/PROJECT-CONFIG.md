# Project preferences

Use `git-commit-suggest config --init --project` to create `.git-commit-suggest.json` at the Git root. Update it with `config --project --set language=pt-BR`; maps and policy use JSON values: `--set 'policy={"allowedTypes":["feat","fix"]}'`. Existing personal setup remains required for interactive use. `config --effective --json` explains effective values and their origins; `--ci` explicitly resolves project settings and defaults without reading personal preferences.

Precedence for presentation: defaults, personal, project, request preset, explicit request settings. `context --preset compact` uses zero bullets; `detailed` uses 2–4. Neither writes configuration. Project policy (`allowedTypes`, `allowedScopes`, `maxSubjectLength`) remains attached to effective settings and cannot be weakened by presets or request settings.

`scopeMappings` is an ordered list of `{pattern, scope}`. Patterns are relative POSIX paths and support `*`, `**`, `?`; the first match wins. Potential overlaps produce warnings. A scope is suggested only if all selected files map to the same scope and scope detection is enabled. Example: `{"pattern":"apps/api/**","scope":"api"}`. Multiple packages never force an arbitrary scope.

Only root project configuration is discovered, including from subdirectories and worktrees. Unknown properties, unsupported config versions and invalid policy are errors. The personal configuration file is never manually edited. Project writes use validation and atomic replacement.
