<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest-skill/main/assets/hero.png" alt="Git Commit Suggest — Conventional Commits for Claude Code and Codex" width="900" />
</p>

<h1 align="center">Git Commit Suggest</h1>

<p align="center">
  <strong>Better commits. Less guesswork.</strong><br />
  <sub>Evidence-based Conventional Commits. English types, six languages, ready to paste.</sub>
</p>

<p align="center">
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/releases"><img src="https://img.shields.io/github/v/release/wallacemaia2007/git-commit-suggest-skill?style=for-the-badge&amp;color=8a63d2&amp;label=release" alt="Latest release" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/actions/workflows/test.yml"><img src="https://img.shields.io/github/actions/workflow/status/wallacemaia2007/git-commit-suggest-skill/test.yml?branch=main&amp;style=for-the-badge&amp;label=tests" alt="GitHub Actions tests" /></a>
  <a href="https://github.com/anthropics/claude-code"><img src="https://img.shields.io/badge/Claude_Code-Skill-D97757?style=for-the-badge&amp;logo=anthropic&amp;logoColor=white" alt="Claude Code skill" /></a>
  <a href="https://github.com/openai/codex"><img src="https://img.shields.io/badge/Codex-Skill-111827?style=for-the-badge&amp;logo=openai&amp;logoColor=white" alt="Codex skill" /></a>
  <br />
  <a href="https://github.com/anthropics/skills"><img src="https://img.shields.io/badge/Claude-Skills-8A63D2?style=for-the-badge" alt="Claude Skills" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge" alt="MIT License" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/stargazers"><img src="https://img.shields.io/github/stars/wallacemaia2007/git-commit-suggest-skill?style=for-the-badge&amp;logo=github" alt="GitHub stars" /></a>
  <a href="https://github.com/wallacemaia2007/git-commit-suggest-skill/pulls"><img src="https://img.shields.io/badge/PRs-welcome-F59E0B?style=for-the-badge" alt="PRs welcome" /></a>
</p>

<p align="center">
  <a href="#quickstart">Quickstart</a> ·
  <a href="#installation-options">Install</a> ·
  <a href="#customize-when-you-want">Configuration</a> ·
  <a href="#demonstration">Demo</a> ·
  <a href="docs/USAGE.md">Docs</a> ·
  <a href="README.pt-BR.md">Português</a>
</p>

Current checkout: **1.4.0-rc.1, prepared locally and unpublished**. Public installation commands below fetch upstream; use a local copy or tarball to review this candidate. See [compatibility evidence](docs/COMPATIBILITY.md).

Evidence-based Conventional Commits for AI coding agents. Analyze selected Git changes, preserve project conventions and validate the message before returning it.

[Português](README.pt-BR.md) · [Quickstart](docs/QUICKSTART.md) · [Configuration](docs/CONFIG.md) · [Benchmark](docs/BENCHMARK.md) · [Compatibility](docs/COMPATIBILITY.md)

## Quickstart

```bash
npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest
```

Then ask your agent: **Suggest a commit for my changes.**

```text
feat(api): add cursor pagination

- Return a page of results
- Include a continuation cursor
```

This example is illustrative; actual claims must match your diff.

Personal configuration is optional. First use works without a browser, an API key or creating config.json. Your agent needs Git, Node.js and shell access. Node 22/24 are recommended; Node 18/20 remain compatibility targets.

## What it does

- Select staged, unstaged, all pending changes or literal file paths, preserving partial staging.
- Write in English, Brazilian Portuguese, Spanish, French, Italian or German, with English commit types.
- Apply project preferences, mandatory policy, monorepo scope maps and supported declarative conventions.
- Use compact, standard or detailed output; return text or a validated structured message.
- Propose atomic commit groups and verify their snapshots, coverage and dependencies.
- Report incomplete evidence and conflicts instead of fabricating a result.

The **agent writes the message**. Helpers collect context and validate objective rules locally; they do not generate messages with a model or modify Git state. Semantic fidelity remains an agent/reviewer responsibility.

## Customize when you want

New-user defaults are English, a 72-character subject, 0–4 evidence-backed details, a blank separator and optional scope. Existing v1 preferences and CI preserve historical defaults.

```text
node <skill-dir>/scripts/configure.mjs --set language=pt-BR
node <skill-dir>/scripts/configure.mjs --terminal
```

The configurator also has a local browser UI. Cancellation does not save. Request-only options on context/check do not persist; never edit personal config by hand.

```text
git-commit-suggest context --mode compact --source staged
git-commit-suggest check --file message.txt --mode compact --format json
git-commit-suggest config --effective --json
git-commit-suggest doctor --json
```

These commands require the optional npm CLI and a current skill installation; direct Node helpers work with a copied skill. `check --json` remains a validation report, while `--format json` adds the validated message in data.message. See [Usage](docs/USAGE.md).

## Installation options

### Codex

```text
codex plugin marketplace add wallacemaia2007/git-commit-suggest-skill
```

Then select the plugin in the app's supported installation interface. See [installation methods and verification](docs/INSTALLATION.md). Public commands fetch the upstream revision; this unpublished candidate must be tested from a local copy or tarball.

### Claude Code

```text
/plugin marketplace add wallacemaia2007/git-commit-suggest-skill
/plugin install git-commit-suggest@git-commit-suggest
```

### Claude.ai (web) / Claude Desktop

Upload a ZIP whose root contains the complete git-commit-suggest skill folder. Execution requires Node, Git and shell access in that environment; uploading alone does not prove those capabilities. Setup is optional. See [SKILL.md](skills/git-commit-suggest/SKILL.md).

### Manual / other agents

Copy the complete skills/git-commit-suggest folder to the agent's supported skills directory, or use the skills CLI above. Actual installation/activation/suggestion acceptance must be verified per agent; local resolver tests do not establish every integration.

## Demonstration

<p align="center">
  <img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest-skill/main/assets/git-commit-suggest-demo.webp" alt="Animated demonstration of the agent reviewing Git changes and validating a commit suggestion" width="960" />
</p>

The animation shows the agent reading selected changes and returning a validated commit suggestion. Media stays in public source, outside the installed npm package.

The separate [helper walkthrough](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/assets/demo.webm) covers isolated manual installation, context collection, validation and optional language configuration. Its suggestions were authored before recording. [Walkthrough details](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/assets/DEMO.md).

## Quality, compatibility and privacy

The local writing trial contains 80 real licensed selected-file cases and 240 generated/reviewed responses. It is not a controlled superiority claim: model/settings are not exposed, one trial was executed and human acceptance was not measured. [Methodology and negative results](docs/BENCHMARK.md).

Windows Node 18/20/22/24 passed local checks. A new hosted matrix and actual external-agent sessions remain pending. Read the [compatibility evidence](docs/COMPATIBILITY.md) and [distribution boundaries](docs/DISTRIBUTION.md) for limits.

No mandatory AI API, backend, telemetry or automatic source upload. No automatic staging, commits or push. Sensitive-path omissions are not a complete secret scanner. [Security and privacy](SECURITY.md).

[Migration from v1.3](docs/MIGRATION.md) · [Examples](docs/EXAMPLES.md) · [Integrations](docs/INTEGRATIONS.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) · [Contributing](https://github.com/wallacemaia2007/git-commit-suggest-skill/blob/main/CONTRIBUTING.md)

[MIT](LICENSE). Third-party benchmark excerpts retain their upstream licenses and notices.
