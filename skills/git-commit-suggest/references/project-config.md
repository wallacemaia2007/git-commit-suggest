# Project configuration

`.git-commit-suggest.json` lives at the Git root. Precedence is defaults → personal → project → request preset → explicit request settings. `policy` constraints are mandatory during validation. Configuration errors must be fixed rather than ignored.

Use `node <skill-dir>/scripts/configure.mjs --init --project` or `--project --set language=pt-BR` when requested. `--effective --json` prints origins; it does not save. `compact` sets min/max details to 0; `detailed` sets 2–4. Personal setup is optional; absence uses new-user defaults without writing. `--ci` is an explicit noninteractive project/default resolution mode.

`scopeMappings` contains ordered `{pattern,scope}` entries with root-relative POSIX patterns (`*`, `**`, `?`). First match wins. Do not force a scope across unrelated packages. `suggestedScope` is a hint, never proof of semantic purpose.
