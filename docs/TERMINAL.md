# Terminal commands

`--help` and per-command help work without installation, Git or browser setup. No-command invocation retains installation/configuration behavior. Unknown commands and unknown installer options fail before installing.

`check --file message.txt --json` reads UTF-8 (including BOM/CRLF), returns `{schemaVersion,ok,diagnostics,data}` and never echoes the input message in errors. Stdin and positional messages remain supported. `--preset` and `--set` are temporary. `--ci` explicitly resolves project/default preferences without personal setup or a browser. Outside a Git repository, standalone validation can still use defaults/personal preferences. Warning-only imported rules do not cause failure; project policy always applies.

`config --effective --json` exposes resolved settings and origins in `data`. `--ci` is available for deterministic project/default inspection. Personal `config --print` retains its original raw config output.

`doctor --json` reports selected/alternative installations, missing helpers, divergent copies, runtime and effective preferences. Human output also shows selected installation and project. It does not repair or write anything. A selected outdated copy or invalid configuration is an error; absent or valid incomplete personal settings are allowed; an unselected outdated copy is a warning. Use `-a <agent>` and `-g` to choose a copy. Project installations are resolved from the current directory up to the Git root, without crossing into parent repositories.

JSON uses stdout, diagnostics/logs use stderr in human mode. Checks exit 0 for success or warnings and 1 for invalid input, failed validation or operational errors. Context retains its v1 top-level JSON and exit 2 for conflicts. A successful check validates supported structure/rules, not semantic accuracy.
