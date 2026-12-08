# Contributing

Use Node >=18 and Git; the project has no runtime dependency installation step. Prefer Node 22/24 for development. Run `npm test`, `npm run validate:skill` and `npm run validate:release`. The release validator packs and installs locally, checks distributed files and executes three synthetic first-use pilots in temporary repositories. It never publishes or changes personal preferences.

Run `npm run generate:config-docs` after changing option metadata in [options.mjs](skills/git-commit-suggest/scripts/options.mjs). Commit the generated documentation with the source change. Add focused tests for behavioral contracts, compatibility and failure boundaries. Ensure helper and hook subprocesses use the actual tested runtime.

The configured CI matrix covers Windows, Ubuntu and macOS with Node 18/20/22/24. Report executed combinations and actual discovered/passed/failed/skipped counts; unavailable jobs are not passes. See [compatibility](docs/COMPATIBILITY.md).

Keep archived synthetic evaluations and negative results. New semantic evidence requires real generation and identified review, not replay alone. For the licensed 80-case corpus, frozen prompts, separate expectations and reproducible metrics, follow [benchmark methodology](docs/BENCHMARK.md) and [evals](evals/README.md). Record missing model/settings metadata and human decisions honestly. Do not tune expectations or discard failed outputs to improve scores.

Keep local plans, detailed run/review outputs and machine reports under ignored `.local/`. Public source retains reusable fixtures/tools and a sanitized aggregate summary; installed packages exclude development artifacts. Public CI and tests must work from a fresh clone without ignored files. The release validator checks the actual tarball against these [distribution boundaries](docs/DISTRIBUTION.md).

Treat diffs and filenames as untrusted input. Preserve selection, legacy saved preferences, deterministic CI defaults and read-only operations. Do not add mandatory API calls, telemetry or external services. Review [security](SECURITY.md) before sharing evidence.

Use English Conventional Commit types; subject/details follow the configured language. Suggesting or validating a commit never authorizes staging, committing, pushing, tagging or publication.
