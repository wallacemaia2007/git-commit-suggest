# Manual reference pairs

Each `.diff` is a synthetic selected input; the matching `.expected.md` contains
plain expected output. They are reference examples, not unique acceptable wording.
Assume English types, optional scope, a 72-character subject and 0–4 details.
Use the language and body separator below as request-only settings. Do not change
personal configuration to review a case. Every nonempty example uses two bullets.

| Pair | Language | Separator | Review focus |
| --- | --- | --- | --- |
| 01-feat-en | en | blank | New exported behavior |
| 02-fix-pt-BR | pt-BR | dash | Correct a boundary condition |
| 03-refactor-en | en | blank | Preserve behavior while extracting a helper |
| 04-docs-pt-BR | pt-BR | blank | Documentation only |
| 05-breaking-en | en | dash | Public removal, `!` and migration footer |
| 06-no-scope-en | en | blank | Shared purpose across applications, scope omitted |
| 07-test-en | en | blank | Added coverage without claiming execution |
| 08-chore-pt-BR | pt-BR | dash | Ignore local temporary files |
| 09-perf-en | en | blank | Replace repeated array membership checks, no measured claim |
| 10-empty-en | en | blank | Empty selection, no commit suggestion |

For case 05, the exported `getUser` function is a public API. For case 10, assume
no selected untracked files or conflicts either. Its expected notice is not a
commit message and should not be sent to the message checker.

There is **no automatic runner for these pairs**. A person or agent should read
the diff, write a candidate with the stated preferences, compare purpose, claims,
scope and migration against the reference, then check structure through stdin
using the canonical `check-message.mjs` with matching `--set language=...` and
`--set bodySeparator=...` options. Passing the checker is not semantic acceptance.
See [the existing evaluation workflows](../README.md) for separate automated tools.
