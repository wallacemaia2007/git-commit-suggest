# Public source and installed files

The public repository contains maintained source, user documentation, tests, CI, licensed evaluation fixtures and a compact benchmark summary. Test fixtures are intentional public examples, not user projects or runtime dependencies.

Local implementation plans, phase notes, machine paths, detailed run outputs, execution logs and tarballs belong in the Git-ignored `.local/` directory. Legacy output locations are also ignored to prevent accidental reintroduction. Personal `skills/git-commit-suggest/config.json` stays ignored. Generated experiment results must not be used as prerequisites for public CI or a fresh clone's tests.

The npm package uses an explicit `package.json#files` allowlist: the CLI, complete runtime skill (instructions, references, scripts, UI and agent metadata), user guides, license and optional integration examples. It excludes repository agent instructions, plugin authoring manifests, development scripts, tests, evaluation data/results, media, local plans and machine reports. Plugin manifests remain in public source for marketplace distribution. A direct skill-folder installation only needs the complete `skills/git-commit-suggest` folder; do not include personal config.

GitHub source ZIPs and Git clones contain the public source tree, including developer tests and licensed fixtures. npm package boundaries do not make committed repository files private. `.gitignore` prevents future additions; it does not erase already published Git history.

Run `npm run validate:release` before release. It inspects the actual tarball, rejects internal/development paths, checks all required runtime modules, installs in a clean temporary prefix and executes three first-use pilots. `npm test` also checks ignored local locations and public CI independence. These checks do not publish anything.

npm's [files documentation](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/#files) describes the allowlist and automatically included package metadata. The actual package inventory is validated rather than inferred from ignore rules alone.
