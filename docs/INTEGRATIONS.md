# Optional integrations

Examples are templates, not automatically installed settings. No command installs hooks or overwrites editor/CI files. Merge deliberately with existing tooling.

## Editor

`examples/vscode/tasks.json` uses process tasks, so file paths are passed as arguments rather than shell fragments. The first task validates an existing message file in CI mode; the second inspects staged context with normal personal setup. Adapt the default `.agents/skills` location to the installed agent and merge tasks rather than replacing `.vscode/tasks.json`.

## commit-msg

`examples/hooks/commit-msg` calls the local helper with `--ci --file "$1"`. The first hook argument is the proposed message file; a nonzero exit rejects the commit. The helper never rewrites that file. Install the example only after checking `core.hooksPath` and existing hooks, then chain it through any existing hook manager. Make it executable on Unix. Git's hook contract is documented at https://git-scm.com/docs/githooks#_commit_msg.

The hook uses `node` from PATH by default. Set `GIT_COMMIT_SUGGEST_NODE` to an absolute Node executable when using a version manager or temporary runtime whose shell shim is unsuitable for Git's hook shell. Runtime-matrix tests pass the actual `process.execPath` so each hook is exercised under the intended Node version.

## CI

`examples/ci/check-commits.mjs --checker <trusted-checker-script> --from <base> --to <head>` validates non-merge commits individually. Fetch both revisions; merge commits are explicitly counted as skipped. Ranges above 200 non-merge commits require a narrower selection. Reports contain commit IDs and diagnostics, not full message text. Missing helpers or malformed reports fail the check.

`examples/ci/commit-messages.yml` is a workflow template for this source layout. It uses environment variables for PR SHAs and read-only repository permissions. Other projects must provide the checker at a pinned version or adapt the path; there is no model/provider dependency. Once a package release is available, `git-commit-suggest check --ci` uses that package's bundled checker without requiring a separate skill installation. Explicit `-a`/`-g` still selects an installation. Pin package versions in CI instead of using an unversioned latest download.

These integrations check supported message structure and project rules. They do not establish semantic fidelity, and partial commitlint compatibility still requires the project's full external validator.
