import fs from "node:fs";
import path from "node:path";
import { git } from "./git.mjs";
import { diagnostic } from "./diagnostics.mjs";

const supported = new Set(["type-enum", "scope-enum", "header-max-length", "scope-empty"]);

export function readConventions(root, { history = false, historyLimit = 20 } = {}) {
  if (!Number.isInteger(historyLimit) || historyLimit < 1 || historyLimit > 50) throw new Error("O limite de histórico deve ficar entre 1 e 50.");
  const result = { source: null, rules: [], diagnostics: [] };
  const candidates = [];
  for (const file of [".commitlintrc.json", "commitlint.config.json"]) {
    if (!fs.existsSync(path.join(root, file))) continue;
    let value;
    try { value = JSON.parse(fs.readFileSync(path.join(root, file), "utf8")); }
    catch { throw new Error(`JSON de convenções inválido: ${file}`); }
    candidates.push({ file, value });
  }
  const packageFile = path.join(root, "package.json");
  if (fs.existsSync(packageFile)) {
    let value;
    try { value = JSON.parse(fs.readFileSync(packageFile, "utf8")); }
    catch { throw new Error("Não foi possível ler package.json para verificar convenções."); }
    if (value?.commitlint) candidates.push({ file: "package.json#commitlint", value: value.commitlint });
  }
  for (const file of ["commitlint.config.js", "commitlint.config.cjs", "commitlint.config.mjs", "commitlint.config.ts", ".commitlintrc.js", ".commitlintrc.cjs", ".commitlintrc.yaml", ".commitlintrc.yml"]) {
    if (fs.existsSync(path.join(root, file))) result.diagnostics.push(diagnostic("CONVENTION_CONFIG_SKIPPED", "Configuração detectada, mas não executada/importada automaticamente.", { severity: "warning", path: file }));
  }
  if (candidates.length > 1) result.diagnostics.push(diagnostic("CONVENTION_MULTIPLE", "Várias configurações declarativas detectadas; usando a primeira na ordem documentada.", { severity: "warning" }));
  if (candidates.length) {
    const { file, value } = candidates[0];
    result.source = file;
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Configuração de convenções precisa ser um objeto.");
    for (const field of Object.keys(value).filter(key => key !== "rules")) result.diagnostics.push(diagnostic("CONVENTION_FIELD_SKIPPED", "Campo externo não importado; a compatibilidade é parcial.", { severity: "warning", path: file, field }));
    if (value.rules !== undefined && (!value.rules || typeof value.rules !== "object" || Array.isArray(value.rules))) throw new Error("rules de convenções precisa ser um objeto.");
    for (const [name, rule] of Object.entries(value.rules ?? {})) {
      if (!Array.isArray(rule) || ![0, 1, 2].includes(rule[0])) throw new Error(`Regra declarativa inválida: ${name}`);
      if (rule[0] === 0) continue;
      const validWhen = name === "scope-empty" ? ["always", "never"].includes(rule[1]) : rule[1] === "always";
      const validValue = ["type-enum", "scope-enum"].includes(name) ? Array.isArray(rule[2]) && rule[2].every(item => typeof item === "string") : name === "header-max-length" ? Number.isInteger(rule[2]) && rule[2] > 0 : true;
      if (!supported.has(name) || !validWhen || !validValue || value.parserPreset !== undefined) {
        result.diagnostics.push(diagnostic("CONVENTION_RULE_SKIPPED", "Regra ou parser não suportado; a validação externa completa continua necessária.", { severity: "warning", path: file, field: `rules.${name}` }));
        continue;
      }
      result.rules.push({ name, when: rule[1], value: rule[2] ?? null, severity: rule[0] === 2 ? "error" : "warning" });
    }
  }
  if (history) {
    const subjects = (git(root, ["log", `-${historyLimit}`, "--format=%s", "-z"], { optional: true }) ?? "").split("\0").filter(Boolean);
    const types = new Set(), scopes = new Set();
    for (const subject of subjects) {
      const match = subject.match(/^([a-z][a-z0-9-]*)(?:\(([^()\r\n]+)\))?!?: /);
      if (match) { types.add(match[1]); if (match[2]) scopes.add(match[2]); }
    }
    result.history = { sampled: subjects.length, types: [...types].sort(), scopes: [...scopes].sort(), role: "hint-only" };
  }
  return result;
}
