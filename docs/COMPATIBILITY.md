# Compatibility evidence

The implementation retains Node >=18 compatibility. Prefer Node 22 or 24 for new installations; 18/20 remain compatibility targets. The configured hosted matrix now covers Windows, Ubuntu and macOS with Node 18/20/22/24. A configured job is not evidence that the new version ran there.

## Current local validation

Actual Windows x64 executables were checked independently, including their helper/hook subprocesses. The final implementation checkpoint used Node 18.20.8, 20.20.2, 22.22.0 and 24.23.0: each discovered 115 tests, passed 114, failed 0 and skipped 1. Each also passed tarball installation and three first-use pilots without personal setup. Detailed machine reports remain local; the public [release validation](RELEASE-VALIDATION.md) summarizes results and subsequent distribution checks without exposing local paths or execution logs.

The original Windows failure was installation lookup through equivalent filesystem paths. Ancestor traversal now canonicalizes the working directory and Git root before comparing them. Regression coverage includes a junction/alias with Unicode and spaces and an actual CLI invocation from a nested directory. Other tests exercise CRLF/LF/BOM, literal paths, partially staged files, generated/sensitive omissions, empty histories, conflicts, binary content, renames, worktrees, submodules and large/truncated context.

File-symlink creation is denied with EPERM on this machine and remains a visible skip. Directory-junction execution is a separate test that ran successfully. It does not prove file-symlink execution here. Native headless behavior is tested with environment fixtures; a real WSL or SSH session has not been exercised.

## Hosted and agent checks

The previous v1.3 hosted run was inspected: Ubuntu/macOS jobs passed and Windows jobs failed in installation selection from a subdirectory. That is historical evidence, not validation of these changed files. The new workflow has not been pushed or rerun. New Linux/macOS jobs and a corrected hosted Windows run remain pending explicit remote authorization.

Resolver/packaging tests are not actual agent acceptance. Codex, Claude Code, Cursor, OpenCode, Roo Code, GitHub Copilot and Continue still require independent installation, first activation and real suggestion checks in their target environments before compatibility is claimed. The local independent-agent writing benchmark uses supplied evidence and does not establish these integrations.

Manual `release-check.yml` validates a package without publishing. `benchmark-check.yml` validates the licensed corpus and public evaluator/metrics contracts without relying on local experiment output or calling a model. Stable release still requires hosted matrix results, actual per-agent acceptance, controlled benchmark metadata, owner review and explicit publication authorization. See [distribution boundaries](DISTRIBUTION.md).
