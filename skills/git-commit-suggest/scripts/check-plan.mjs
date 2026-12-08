#!/usr/bin/env node
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { collectContext } from "./prepare-context.mjs";
import { resolveConfig } from "./lib/effective-config.mjs";
import { validatePlan } from "./lib/commit-plan.mjs";
import { diagnostic, report, emitReport } from "./lib/diagnostics.mjs";

function main(args) {
  if (args.includes("--help")) { console.log("Usage: git-commit-suggest plan check --file plan.json [--json] [--ci]\nSave plans outside the selected working tree, or in an ignored directory."); return; }
  let file, json = false, ci = false;
  for (let index = 0; index < args.length; index++) {
    if (index === 0 && args[index] === "check") continue;
    if (args[index] === "--file" && args[index + 1]) file = args[++index];
    else if (args[index] === "--json") json = true;
    else if (args[index] === "--ci") ci = true;
    else throw new Error("Argumento inválido. Use plan check --help.");
  }
  if (!file) throw new Error("Informe --file com o plano.");
  let plan;
  try { plan = JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "")); }
  catch { throw new Error("Não foi possível ler o plano JSON."); }
  if (!plan?.selection || !["staged", "unstaged", "all"].includes(plan.selection.source) || !Array.isArray(plan.selection.paths) || plan.selection.paths.some(item => typeof item !== "string")) throw new Error("Seleção inválida no plano.");
  const effective = resolveConfig({ ci });
  const context = collectContext({ source: plan.selection.source, paths: plan.selection.paths, maxChars: 200000, maxFileChars: 200000 });
  const result = validatePlan(plan, context, effective.config);
  result.diagnostics.unshift(...effective.diagnostics);
  emitReport(result, json);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try { main(process.argv.slice(2)); }
  catch { emitReport(report(null, [diagnostic("PLAN_INPUT", "Não foi possível verificar o plano. Confira --file, a seleção e a configuração.")]), process.argv.includes("--json")); }
}
