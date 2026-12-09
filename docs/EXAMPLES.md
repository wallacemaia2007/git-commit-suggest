# Examples

These are illustrative messages, not claims about an executed diff. Defaults are `language: "en"` and `bodySeparator: "blank"`; use the explicit request-only overrides shown for other languages or separators. The subject always has a blank line below it; `dash` adds a standalone `-` line before details. Do not change saved preferences just to reproduce an example.

## feat (`bodySeparator: "blank"`)
```text
feat(auth): add google oauth login

- Add Google OAuth provider
- Implement callback route
- Persist session after login
```

## fix (pt-BR)
With `"language": "pt-BR"` and `"bodySeparator": "dash"`
```text
fix(form): corrige envio duplicado

-
- Desativa o botão durante o envio
- Impede cliques múltiplos
- Trata estado de carregamento no formulário
```

## refactor (es)
With `"language": "es"`
```text
refactor(api): simplifica el manejo de errores

- Extrae el mapeo de errores a un util compartido
- Elimina bloques try/catch redundantes
- Mejora la tipificación de las respuestas
```

## docs
With `"bodySeparator": "dash"`
```text
docs(readme): update installation guide

-
- Add skill installation instructions
- Include PowerShell and Bash scripts
- Clarify manual setup
```

## chore
```text
chore(deps): update dependencies

- Bump package versions
- Update lockfile
- Check for breaking changes
```

## Breaking public API removal

With `"language": "en"` and `"bodySeparator": "dash"`, assuming the removed alias is public:

```text
refactor(api)!: remove the public getUser alias

-
- Remove the getUser export
- Keep fetchUser as the user retrieval entry point

BREAKING CHANGE: replace getUser imports and calls with fetchUser.
```

The `!` follows the type/scope and the footer explains migration outside the counted details. With `blank`, omit the standalone dash. See [breaking-change guidance](BREAKING-CHANGES.md). A private rename alone does not justify this marker.
