# Configuração

Personal configuration is optional. Install with npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest. First use reads in-memory defaults without a browser or config.json writes. Existing v1 settings and CI retain historical defaults. Customize explicitly using configure.mjs, --terminal, --set or --defaults. Cancellation does not save. See [SKILL.md](../skills/git-commit-suggest/SKILL.md).

## Opções

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `language` | `select` | `"en"` | Idioma do assunto e dos detalhes. Choices: `en`, `pt-BR`, `es`, `fr`, `it`, `de`. |
| `maxSubjectLength` | `number` | `72` | Limite de caracteres da primeira linha. Range: 40–100. |
| `detailCount.min` | `number` | `0` | Quantidade mínima de bullets. Use 0 para permitir apenas o assunto. Range: 0–10. |
| `detailCount.max` | `number` | `4` | Quantidade máxima de bullets. Use 0 para omitir os detalhes. Range: 0–10. |
| `bodySeparator` | `select` | `"blank"` | Separação entre assunto e detalhes. Choices: `blank`, `dash`. |
| `scope.allow` | `confirm` | `true` | Permite um scope no assunto. |
| `scope.autoDetect` | `confirm` | `true` | Infere o scope a partir dos arquivos alterados. |
| `imperativeMood` | `confirm` | `true` | Prefere verbos no modo imperativo. |

Os tipos Conventional Commits permanecem em inglês.
