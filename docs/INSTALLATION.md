# Installation and verification

The public commands below install the revision available upstream. They do not install this unpublished local candidate. To exercise the candidate, copy its complete `skills/git-commit-suggest` folder into an isolated agent skills directory or run `npm run smoke:install` for the temporary tarball pilots. Never copy personal config into a shared installation.

| Method | Instructions | Evidence for this candidate |
| --- | --- | --- |
| Skills CLI | `npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest` | Syntax verified; external activation pending |
| Codex marketplace | Add the marketplace with `codex plugin marketplace add wallacemaia2007/git-commit-suggest-skill`; install through the app's plugin interface supported by your version | Manifest/resolver checks; actual activation pending |
| Claude Code | `/plugin marketplace add wallacemaia2007/git-commit-suggest-skill`, then `/plugin install git-commit-suggest@git-commit-suggest` | Manifest/resolver checks; actual activation pending |
| Manual skill folder | Copy the complete folder to the target agent's skills directory | Temporary copy and real helper execution verified |
| ZIP upload | ZIP the complete skill folder; use a target environment with Node, Git and shell access | Upload/activation not exercised |
| npm CLI | Install the prepared tarball in an isolated prefix; run its CLI with a selected installation | Clean tarball install and three first-use pilots verified |

After installation, ask for a suggestion from a small real diff, verify the selected installation with `doctor --json`, inspect its context and validate the exact final message. This is necessary for per-agent acceptance; a manifest or successful download alone is insufficient.

The skill helpers contain no telemetry. Third-party installers and agents have their own behavior. The Skills CLI documents anonymous telemetry and the `DISABLE_TELEMETRY=1` opt-out; use that environment variable if desired.

Syntax sources checked 2026-12-08: [Skills CLI](https://github.com/vercel-labs/skills), [Codex marketplace authoring](https://developers.openai.com/plugins/build/plugins), [Claude Code plugin installation](https://code.claude.com/docs/en/plugins/install), [Skills CLI telemetry](https://www.skills.sh/docs/cli). These sources establish installation syntax, not acceptance testing of this candidate.
