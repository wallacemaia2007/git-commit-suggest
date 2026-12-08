# Public validation summary

## v1.4.0-rc.1

The implementation checkpoint ran on actual Windows Node 18.20.8, 20.20.2, 22.22.0 and 24.23.0 executables: each discovered 115 tests, passed 114, failed 0 and skipped 1 (file-symlink EPERM). Each also passed a clean tarball installation and three first-use pilots. Hosted Windows/Ubuntu/macOS results and actual external-agent acceptance for these sources remain pending.

After separating internal material from public source and narrowing distribution, Windows Node 22.22.0 discovered 117 tests: 116 passed, 0 failed and 1 skipped for the same EPERM restriction. New checks cover ignored local artifacts and CI independence from experiment logs. Clean installation and all three first-use pilots passed with the reduced package. The package validator rejects development/internal files in the actual tarball. Detailed plans, machine reports and run outputs stay in ignored local storage; [distribution boundaries](DISTRIBUTION.md) describe what is public and installed.

A separate temporary copy containing only public source, with no ignored config/plans/reports, also passed 116 of 117 tests with the same single EPERM skip. Reduced-package validation and all three first-use pilots passed on actual Node 22.22.0 and 24.23.0. The package contains 56 files (approximately 63 kB compressed), compared with the earlier 425-file candidate; it also validates that all relative documentation links resolve inside the installed package.

The public benchmark contains reusable licensed fixtures/tools and an aggregate trial summary; raw local run/review outputs are excluded. Unknown model/settings still prevent controlled comparability, and human acceptance is unmeasured. See [benchmark methodology](BENCHMARK.md).

## Historical v1.3.0 checkpoint

Date: 2026-12-08. Implementation is complete through the local release gate. Publication and full hosted platform validation are not represented as completed.

| Executed environment | Discovered | Passed | Failed | Skipped |
| --- | --- | --- | --- | --- |
| Windows, Node 18.20.8 | 87 | 86 | 0 | 1 |
| Windows, Node 20.20.2 | 87 | 86 | 0 | 1 |
| Windows, Node 22.22.0 | 87 | 86 | 0 | 1 |

The skipped test requires creating a file symlink, which Windows denied with EPERM. Directory junction execution was exercised separately and passed. The initial Node 18/20 hook attempt found an unsuitable npx shell shim; the hook now accepts an explicit executable and the final matrix above uses each actual runtime. A checkout test also verifies LF hook endings with `core.autocrlf=true`.

Independent writing evaluation: baseline 24/24, initial candidate 22/24, revised candidate 24/24. All final responses received root semantic review. The initial failure was unsupported conversion of timeout values into units; original artifacts and the correction are retained in `evals/results/`. Replaying those property checks is not a new model evaluation and does not establish statistical superiority.

`npm run validate:release` successfully packed version 1.3.0, verified required assets and exclusion of personal config, installed the tarball in a temporary directory and ran three synthetic Git pilots: small source/test project, staged/unstaged work with history, and a two-package monorepo. It checked message validation and preservation of Git state. The same command passed from a copied source tree with no ignored personal config. Read-only context collection was also exercised against the actual development repository. These are local functional pilots, not measurements of real-team productivity or acceptance in external production projects.

`npm run validate:skill` passed metadata and reference checks using the dependency-free Node validator. The Python skill-creator validator was not executed because a usable Python interpreter was unavailable. Package/manifest versions agree and generated config documentation was refreshed.

Not executed: Linux/macOS matrix jobs and the hosted GitHub Actions workflow. Docker CLI was present but its Linux daemon was unavailable; macOS was not available. The workflow now contains the unit, skill, archived evaluation and package checks for the declared matrix. These jobs need a subsequent remote run before claiming full platform validation.

Reproduce local checks:

```bash
npm test
npm run validate:skill
npm run eval:compare -- evals/results/baseline.json evals/results/candidate.json
npm run validate:release
```

Detailed machine reports are retained only in ignored local storage. Public source includes sanitized summaries and reproducible validation tools. No remote publication or tag was created as part of these phases.
