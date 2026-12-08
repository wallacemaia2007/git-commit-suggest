#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveConfig } from "./lib/effective-config.mjs";
import { git } from "./lib/git.mjs";
import { digest } from "./lib/snapshot.mjs";
import { diagnostic, report, emitReport } from "./lib/diagnostics.mjs";

export function inspectInstallation(scripts) {
  const diagnostics = [];
  const installations = scripts.map((script, index) => {
    const directory = path.dirname(script);
    const required = ["configure.mjs", "check-message.mjs", "prepare-context.mjs", "check-plan.mjs", "doctor.mjs", "saved-config.mjs", "options.mjs", "lib/effective-config.mjs", "lib/diagnostics.mjs", "lib/snapshot.mjs", "lib/message.mjs", "lib/output-format.mjs"];
    const missing = required.filter(name => !fs.existsSync(path.join(directory, name)));
    let configured = false;
    try { configured = JSON.parse(fs.readFileSync(path.join(directory, "..", "config.json"), "utf8"))?.setupCompleted === true; } catch {}
    if (missing.length) diagnostics.push(diagnostic("INSTALLATION_OUTDATED", "Esta cópia não contém todos os helpers. Atualize a instalação.", { severity: index === 0 ? "error" : "warning", path: script }));
    const fingerprint = digest(required.map(name => fs.existsSync(path.join(directory, name)) ? fs.readFileSync(path.join(directory, name), "utf8") : "missing").join("\0"));
    return { path: script, realPath: fs.realpathSync(script), selected: index === 0, configured, missing, fingerprint };
  });
  if (!scripts.length) diagnostics.push(diagnostic("INSTALLATION_MISSING", "Nenhuma instalação foi encontrada. Instale a skill ou selecione outro agente."));
  if (new Set(installations.map(item => item.fingerprint)).size > 1) diagnostics.push(diagnostic("INSTALLATION_COPIES_DIVERGE", "As cópias instaladas oferecem versões diferentes dos helpers.", { severity: "warning" }));
  return { installations, diagnostics };
}

export function diagnose({ cwd = process.cwd(), scripts } = {}) {
  const inventory = inspectInstallation(scripts ?? [path.join(path.dirname(fileURLToPath(import.meta.url)), "configure.mjs")]);
  const diagnostics = [...inventory.diagnostics];
  let effective = null;
  if (inventory.installations.length) {
    try {
      effective = resolveConfig({ cwd, personalDirectory: path.dirname(path.dirname(inventory.installations[0].path)), allowOutsideRepository: true });
      diagnostics.push(...effective.diagnostics);
      if (!effective.root) diagnostics.push(diagnostic("REPOSITORY_MISSING", "Execute dentro de um projeto Git para verificar preferências do projeto.", { severity: "warning" }));
    } catch (error) { diagnostics.push(diagnostic(error.code?.startsWith("CONFIG_") ? error.code : "CONFIG_INVALID", "Configuração inválida. Use config --print ou config --effective para localizar e corrigir o problema.")); }
  }
  if (Number(process.versions.node.split(".")[0]) < 18) diagnostics.push(diagnostic("RUNTIME_UNSUPPORTED", "Esta versão requer Node.js 18 ou superior."));
  return report({ runtime: { node: process.versions.node, platform: process.platform }, git: git(cwd, ["--version"], { optional: true })?.trim() ?? null, installations: inventory.installations, effective }, diagnostics);
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  if (args.includes("--help")) console.log("Usage: doctor [--json]\nReport selected installation, outdated helpers and effective preferences without changing files.");
  else {
    try {
      if (args.some(arg => arg !== "--json")) throw new Error("Argumento inválido.");
      const scripts = process.env.GCS_INSTALLATIONS ? JSON.parse(process.env.GCS_INSTALLATIONS) : undefined;
      const result = diagnose({ scripts });
      if (!args.includes("--json")) {
        console.log(`Node: ${result.data.runtime.node} (${result.data.runtime.platform})`);
        console.log(`Instalação: ${result.data.installations.find(item => item.selected)?.path ?? "ausente"}`);
        console.log(`Projeto: ${result.data.effective?.root ?? "fora de um repositório"}`);
      }
      emitReport(result, args.includes("--json"));
    } catch { emitReport(report(null, [diagnostic("DOCTOR_INPUT", "Não foi possível diagnosticar a instalação. Confira os argumentos e permissões.")]), args.includes("--json")); }
  }
}
