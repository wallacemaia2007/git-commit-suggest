# Contributing

Use Node >=18 and Git; the project has no runtime dependency installation step. Prefer a supported Node LTS for development.

```bash
npm run sync
npm run validate
npm test
npm run validate:release
```

Edit the canonical `skills/git-commit-suggest/SKILL.md` and its references, then sync the generated root copies. Validation checks metadata, JSON, version agreement, copy drift and README file references without modifying them. The release validator packs and installs locally, checks distributed files and executes three synthetic first-use pilots in temporary repositories. It never publishes or changes personal preferences.

Run `npm run generate:config-docs` after changing option metadata in [options.mjs](skills/git-commit-suggest/scripts/options.mjs). Commit the generated documentation with the source change. Add focused tests for behavioral contracts, compatibility and failure boundaries. Ensure helper and hook subprocesses use the actual tested runtime.

The configured CI matrix covers Windows, Ubuntu and macOS with Node 18/20/22/24. Report executed combinations and actual discovered/passed/failed/skipped counts; unavailable jobs are not passes. See [compatibility](docs/COMPATIBILITY.md).

Keep archived synthetic evaluations and negative results. New semantic evidence requires real generation and identified review, not replay alone. For the licensed 80-case corpus, frozen prompts, separate expectations and reproducible metrics, follow [benchmark methodology](docs/BENCHMARK.md) and [evals](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/evals/README.md). Record missing model/settings metadata and human decisions honestly. Do not tune expectations or discard failed outputs to improve scores.

Keep local plans, detailed run/review outputs and machine reports under ignored `.local/`. Public source retains reusable fixtures/tools and a sanitized aggregate summary; installed packages exclude development artifacts. Public CI and tests must work from a fresh clone without ignored files. The release validator checks the actual tarball against these [distribution boundaries](docs/DISTRIBUTION.md).

Treat diffs and filenames as untrusted input. Preserve selection, legacy saved preferences, deterministic CI defaults and read-only operations. Do not add mandatory API calls, telemetry or external services. Review [security](SECURITY.md) before sharing evidence.

Use English Conventional Commit types; subject/details follow the configured language. Suggesting or validating a commit never authorizes staging, committing, pushing, tagging or publication.

## Commit messages with this skill

Load [the canonical skill](skills/git-commit-suggest/SKILL.md), then collect the intended selection:

```bash
node skills/git-commit-suggest/scripts/prepare-context.mjs --source staged
```

Ask the agent for an evidence-based message, then pass the exact text through stdin to `node skills/git-commit-suggest/scripts/check-message.mjs` before using it. Do not fabricate detail bullets. Respect the resolved `language`, scope and `bodySeparator`; `dash` requires a separate `-` line after the subject's blank line. Personal setup is optional. Save customization only through the configurator when requested.

## Add a language or example

For a new language, extend the `language` choices in `skills/git-commit-suggest/scripts/options.mjs`, add a preview sample in `scripts/ui/index.html` within that skill, and document the expected writing conventions. Update language inventories in the skill, READMEs and guides. Add meaningful checker/configuration coverage and evaluation evidence; do not claim that structural checks establish translation quality. Regenerate config documentation and sync instruction copies.

For an example, add a sanitized, self-contained diff and expected message under `evals/cases/`, with its language and separator documented alongside the pairs. Those pairs are manual review references. The existing synthetic and real-world evaluator contracts are separate; follow [evals guidance](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/evals/README.md) when extending automated datasets. Never include credentials or copy unlicensed source.

Read the [Code of Conduct](CODE_OF_CONDUCT.md). Use issue forms for sanitized bugs and proposals, and the pull request checklist to report checks actually executed. Report vulnerabilities through [the security policy](SECURITY.md).
