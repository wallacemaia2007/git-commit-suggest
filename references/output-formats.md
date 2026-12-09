# Output modes and serialization

Use `--mode compact|standard|detailed` temporarily on context and check, passing the same selection to both. Compact reuses the existing 0–0 preset; standard preserves resolved preferences; detailed reuses 2–4. `--preset` remains supported, but cannot be combined with `--mode`. Explicit `--set` presentation overrides retain their existing precedence. Project policy remains mandatory.

Do not invent details to meet a minimum. When evidence cannot support the configured minimum, explain the limitation and obtain a temporary preference change rather than padding or silently changing configuration. Compact must preserve breaking-change migration information and mandatory footers.

The agent returns plain commit text by default. If structured output is requested, validate first and use `serializeMessage(message, config, "json")` from `scripts/lib/output-format.mjs`. It returns schemaVersion, subject (type/scope/breaking/description), details, footer lines, bodySeparator and the exact normalized message. Footer continuation lines and issue references are preserved; serialization is not a semantic review.

CLI `check --format text` returns validated message text. `check --format json` returns the existing validation report with an additive `data.message` object on success. An invalid message never receives serialized output. `check --json` without `--format` retains its validation-only contract. `context` continues returning evidence JSON, not a generated message. The resolved execution field `mode: interactive|ci` remains distinct from `presentationMode`.
