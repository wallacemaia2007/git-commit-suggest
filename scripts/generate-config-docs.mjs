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

Instale com \`npx skills add wallacemaia2007/git-commit-suggest-skill --skill git-commit-suggest\`. Em instalações locais com navegador acessível, a página de configuração abre na primeira ativação da skill; salve as configurações antes de usá-la. Em ambientes sem navegador acessível, como Claude.ai web, siga o fallback por chat com \`--set\` descrito em [SKILL.md](../skills/git-commit-suggest/SKILL.md). Cancelar a página não conclui a configuração.

Reconfigure com \`node <pasta-da-skill>/scripts/configure.mjs\`, pedindo ao agente.

## Opções

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
${rows.join("\n")}

Os tipos Conventional Commits permanecem em inglês.
`;
fs.writeFileSync(path.join(root, "docs", "CONFIG.md"), document);
