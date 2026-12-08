import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { options } from "../skills/git-commit-suggest/scripts/options.mjs";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const rows = options.map(option => {
  const type = option.type === "confirm" ? "confirm" : option.type;
  return `| \`${option.key}\` | \`${type}\` | \`${JSON.stringify(option.default)}\` | ${option.description}${option.choices ? ` Choices: ${option.choices.map(value => `\`${value}\``).join(", ")}.` : option.min !== undefined ? ` Range: ${option.min}–${option.max}.` : ""} |`;
});
const document = `# Configuração

Personal configuration is optional. Install with npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest. First use reads in-memory defaults without a browser or config.json writes. Existing v1 settings and CI retain historical defaults. Customize explicitly using configure.mjs, --terminal, --set or --defaults. Cancellation does not save. See [SKILL.md](../skills/git-commit-suggest/SKILL.md).

## Opções

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
${rows.join("\n")}

Os tipos Conventional Commits permanecem em inglês.
`;
fs.writeFileSync(path.join(root, "docs", "CONFIG.md"), document);
