# Breaking-change messages

Use a breaking marker only for a demonstrated incompatibility in a public
contract: removing an exported API, changing a required input or replacing a
documented response shape. A private helper rename or refactor alone is not
evidence of a breaking change. Read selected implementation and supplied intent;
ask for missing contract information when needed.

Put `!` after the type or closing scope parenthesis, immediately before `:`:
`feat(api)!: ...` or `refactor!: ...`. Types stay English; description, details
and migration explanation follow the requested language. Keep the literal
`BREAKING CHANGE:` trailer token in English.

## Describe the impact and migration

Include a separate footer naming the removed or changed contract and the action
callers must take. Keep it after a blank line following details, outside the
configured bullet count. Compact mode still requires the migration footer;
never invent padding to satisfy a detail minimum.

Illustrative public API removal, with `language=en` and `bodySeparator=dash`:

```text
refactor(api)!: remove the public getUser alias

-
- Remove the getUser export
- Keep fetchUser as the user retrieval entry point

BREAKING CHANGE: replace getUser imports and calls with fetchUser.
```

With `bodySeparator=blank`, omit the standalone dash line and retain the blank
line below the subject. Without a clear scope use `refactor!:`. Preserve any
mandatory project policy and supported imported convention rules. A required
scope cannot be bypassed by choosing to omit it.

Pass the exact final message through stdin to
`node <skill-dir>/scripts/check-message.mjs`, using the same request-only
`--mode` and `--set` options used for context. The structural checker accepts
breaking syntax and footers; it does not prove public incompatibility, migration
correctness or semantic accuracy. Agent/manual review is still required.

## Release metadata and history

A breaking commit describes a compatibility change, not proof of a published
major release. This repository's requested metadata reset to 1.0.0 preserves the
implementation previously prepared as 1.4.0-rc.1; see the [changelog](../CHANGELOG.md).
Historical merge subjects should be preserved unless rewriting is requested.
Empty diffs produce a no-changes notice, and unresolved conflicts block writing.

See [examples](EXAMPLES.md), [configuration](CONFIG.md) and
[classification guidance](../skills/git-commit-suggest/references/classification.md).
