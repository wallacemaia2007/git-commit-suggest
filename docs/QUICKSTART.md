# Quickstart

Requirements: an agent that can load a local skill and run Git/Node commands, an existing Git working tree and Node 22/24 recommended (18/20 remain compatible).

This checkout is an unpublished candidate. Public installation fetches upstream; for local review copy the complete candidate skill or use the temporary tarball pilots. See [installation and verification](INSTALLATION.md).

```text
npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest
```

Ask: **Suggest a commit for my changes.** No browser or saved personal setup is required. The agent collects evidence, writes a message and checks it before returning plain text.

Useful requests:

- “Only the staged changes.”
- “Use compact output, in Portuguese, for src/api only.”
- “Split the pending changes into commits by purpose.”
- “Return a structured commit plan with coverage.”

Absent preferences use English, 72 characters, 0–4 details, blank separator and optional scope. Existing settings remain intact. Request language/mode overrides do not persist. For explicit customization use `node <skill-dir>/scripts/configure.mjs --set language=pt-BR`, `--terminal` or its local browser UI. Cancel does not save.

Manual installation copies the complete skills/git-commit-suggest directory to an agent-supported skills directory. Do not copy only SKILL.md: scripts and references are required. The optional npm CLI is separate from skill-folder discovery. See [Usage](USAGE.md), [configuration](CONFIG.md), [migration](MIGRATION.md) and [troubleshooting](TROUBLESHOOTING.md).

No helper generates messages by itself or automatically stages/commits/pushes. A successful structural check does not prove factual accuracy. Time-to-first-use has not been measured in real external-agent onboarding sessions.
