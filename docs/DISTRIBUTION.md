# Public source and installed files

## Repository and plugin identity

The canonical repository is `wallacemaia2007/git-commit-suggest-skill`. The npm package, skill, plugin and Claude marketplace retain the shorter name `git-commit-suggest`; repository renaming does not rename those identifiers.

| Source | Declared identity / command |
| --- | --- |
| `package.json` repository, bugs and homepage | `https://github.com/wallacemaia2007/git-commit-suggest-skill` and its issue/readme paths |
| `.claude-plugin/plugin.json` | Plugin `git-commit-suggest` |
| `.claude-plugin/marketplace.json` | Marketplace `git-commit-suggest`, plugin `git-commit-suggest` |
| Claude Code installation | `/plugin marketplace add wallacemaia2007/git-commit-suggest-skill`, then `/plugin install git-commit-suggest@git-commit-suggest` |
| `.codex-plugin/plugin.json`, `.codex-marketplace/git-commit-suggest/plugin.json`, `.agents/plugins/git-commit-suggest/plugin.json` | Plugin `git-commit-suggest`, canonical skill under `skills/git-commit-suggest/` |

These identities are verified against local manifests and the configured Git remote. External marketplace availability, installation and activation require separate checks; see [installation evidence](INSTALLATION.md).

## Distribution boundaries

Edit `skills/git-commit-suggest/SKILL.md` and its `references/` as the source of truth. Run `npm run sync` to generate the identical root `SKILL.md` and root `references/` copies. Do not edit generated copies. `npm run validate` checks for drift without writing files. Install the complete canonical skill folder, never just the root instruction file; runtime scripts remain in the canonical folder.

The public repository contains maintained source, user documentation, tests, CI, licensed evaluation fixtures and a compact benchmark summary. Test fixtures are intentional public examples, not user projects or runtime dependencies.

Local implementation plans, phase notes, machine paths, detailed run outputs, execution logs and tarballs belong in the Git-ignored `.local/` directory. Legacy output locations are also ignored to prevent accidental reintroduction. Personal `skills/git-commit-suggest/config.json` stays ignored. Generated experiment results must not be used as prerequisites for public CI or a fresh clone's tests.

The npm package uses an explicit `package.json#files` allowlist: the CLI, complete runtime skill (instructions, references, scripts, UI and agent metadata), user guides, license and optional integration examples. It excludes repository agent instructions, plugin authoring manifests, development scripts, tests, evaluation data/results, media, local plans and machine reports. Plugin manifests remain in public source for marketplace distribution. A direct skill-folder installation only needs the complete `skills/git-commit-suggest` folder; do not include personal config.

GitHub source ZIPs and Git clones contain the public source tree, including developer tests and licensed fixtures. npm package boundaries do not make committed repository files private. `.gitignore` prevents future additions; it does not erase already published Git history.

Run `npm run validate:release` before release. It inspects the actual tarball, rejects internal/development paths, checks all required runtime modules, installs in a clean temporary prefix and executes three first-use pilots. `npm test` also checks ignored local locations and public CI independence. These checks do not publish anything.

npm's [files documentation](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#files) describes the allowlist and automatically included package metadata. The actual package inventory is validated rather than inferred from ignore rules alone.
