#!/usr/bin/env node
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { getDefaultConfig } from "./options.mjs";
import { resolveConfig, parseAssignments } from "./lib/effective-config.mjs";
import { diagnostic, report, emitReport } from "./lib/diagnostics.mjs";

const scriptPath = fs.realpathSync(fileURLToPath(import.meta.url));

function validateFormat(message, config) {
  const errors = [];
  const normalized = String(message).replace(/\r\n?/g, "\n").trimEnd();
  const lines = normalized.split("\n");
  const subject = lines[0] ?? "";
  const subjectMatch = subject.match(/^([a-z][a-z0-9-]*)(?:\(([^()]+)\))?(!)?: (.+)$/);

  if (!subjectMatch || !subjectMatch[4].trim() || (subjectMatch[2] !== undefined && !subjectMatch[2].trim())) {
    errors.push("Assunto inválido: use type(scope): descrição, por exemplo feat(api): adiciona paginação.");
  } else {
    if (Array.from(subject).length > config.maxSubjectLength) errors.push(`Assunto excede o limite de ${config.maxSubjectLength} caracteres (${Array.from(subject).length}).`);
    if (!config.scope.allow && subjectMatch[2]) errors.push("Scope não permitido pela configuração atual.");
  }

  if (!subject.trim()) errors.push("A mensagem precisa de um assunto.");
  if (lines.length > 1) {
    if (lines[1] !== "") errors.push("Separe o assunto do corpo com uma linha em branco.");
    let detailStart = 2;
    if (config.bodySeparator === "dash") {
      if (lines[2] !== "-") errors.push('A configuração exige uma linha contendo apenas "-" antes dos detalhes.');
      else detailStart = 3;
    } else if (lines[2] === "-") {
      errors.push('A configuração exige uma linha em branco, sem o separador "-".');
    }
    const body = lines.slice(detailStart);
    const footerStart = body.findIndex((line, index) =>
      (index === 0 || body[index - 1] === "") &&
      /^(?:BREAKING CHANGE|[A-Za-z0-9-]+)(?:: | #)\S/.test(line)
    );
    const details = footerStart === -1 ? body : body.slice(0, footerStart);
    if (details.some(line => line.trim() && !line.startsWith("- "))) errors.push('Cada detalhe deve ser um bullet iniciado por "- ".');
    const bullets = details.filter(line => line.startsWith("- "));
    if (bullets.length < config.detailCount.min || bullets.length > config.detailCount.max) {
      errors.push(`Use de ${config.detailCount.min} a ${config.detailCount.max} bullets (recebidos: ${bullets.length}).`);
    }
    if (bullets.some(line => line.slice(2).trim().length === 0)) errors.push("Os bullets não podem estar vazios.");
  } else if (config.detailCount.min > 0) {
    errors.push(`Inclua de ${config.detailCount.min} a ${config.detailCount.max} bullets de detalhes.`);
  }

  return { valid: errors.length === 0, errors };
}

export function lintMessage(message, config = getDefaultConfig()) {
  const format = validateFormat(message, config);
  const diagnostics = format.errors.map(error => diagnostic(
    error.startsWith("Assunto excede") ? "MESSAGE_SUBJECT_LENGTH" : error.startsWith("Assunto inválido") ? "MESSAGE_SUBJECT_FORMAT" : error.startsWith("Scope") ? "MESSAGE_SCOPE_FORBIDDEN" : "MESSAGE_BODY_FORMAT", error
  ));
  const subject = String(message).split(/\r?\n/)[0];
  const match = subject.match(/^([a-z][a-z0-9-]*)(?:\(([^()]+)\))?(!)?: (.+)$/);
  if (match) {
    const policy = config.policy ?? {};
    if (policy.allowedTypes && !policy.allowedTypes.includes(match[1])) diagnostics.push(diagnostic("MESSAGE_TYPE_POLICY", "Tipo não permitido pela policy do projeto.", { line: 1 }));
    if (policy.allowedScopes && match[2] && !policy.allowedScopes.includes(match[2])) diagnostics.push(diagnostic("MESSAGE_SCOPE_POLICY", "Scope não permitido pela policy do projeto.", { line: 1 }));
    if (policy.maxSubjectLength && Array.from(subject).length > policy.maxSubjectLength) diagnostics.push(diagnostic("MESSAGE_LENGTH_POLICY", "Assunto excede o limite obrigatório do projeto.", { line: 1 }));
    for (const rule of config.conventionRules ?? []) {
      const failed = rule.name === "type-enum" ? !rule.value.includes(match[1]) :
        rule.name === "scope-enum" ? Boolean(match[2]) && rule.value.length > 0 && !rule.value.includes(match[2]) :
        rule.name === "header-max-length" ? Array.from(subject).length > rule.value :
        rule.name === "scope-empty" ? (rule.when === "never" ? !match[2] : Boolean(match[2])) : false;
      if (failed) diagnostics.push(diagnostic(`CONVENTION_${rule.name.toUpperCase().replaceAll("-", "_")}`, "Mensagem não atende à regra declarativa importada.", { severity: rule.severity, line: 1, field: rule.name }));
    }
  }
  return { valid: !diagnostics.some(item => item.severity === "error"), diagnostics };
}

export function validateMessage(message, config = getDefaultConfig()) {
  const result = lintMessage(message, config);
  return { valid: result.valid, errors: result.diagnostics.filter(item => item.severity === "error").map(item => item.message) };
}

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  try {
    if (args.includes("--help")) { console.log("Usage: check [--file message.txt] [--json] [--ci] [--preset compact|detailed] [--set key=value]\nRead a message from a file, stdin or positional arguments. No configuration is written."); return; }
    let file, ci = false, preset;
    const assignments = [], positional = [];
    for (let index = 0; index < args.length; index++) {
      const value = args[index];
      if (value === "--") { positional.push(...args.slice(index + 1)); break; }
      if (value === "--file" && args[index + 1]) file = args[++index];
      else if (value === "--preset" && args[index + 1]) preset = args[++index];
      else if (value === "--set" && args[index + 1]) assignments.push(args[++index]);
      else if (value === "--ci") ci = true;
      else if (value === "--json") continue;
      else if (value.startsWith("-")) throw new Error("Argumento inválido. Use check --help.");
      else positional.push(value);
    }
    if (file && positional.length) throw new Error("Escolha --file ou uma mensagem nos argumentos.");
    if (!file && !positional.length && process.stdin.isTTY) throw new Error("Informe --file ou envie a mensagem por stdin.");
    let input;
    try { input = file ? fs.readFileSync(file, "utf8") : positional.join(" ") || fs.readFileSync(0, "utf8"); }
    catch { throw new Error("Não foi possível ler a mensagem. Confira --file ou stdin."); }
    input = input.replace(/^\uFEFF/, "");
    if (!input.trim()) throw new Error("Informe uma mensagem como argumento ou pela entrada padrão (stdin).");
    const effective = resolveConfig({ ci, preset, overrides: parseAssignments(assignments), allowOutsideRepository: true });
    const result = lintMessage(input, effective.config);
    const output = report({ subjectLength: Array.from(input.split(/\r?\n/)[0]).length, configOrigins: effective.origins, mode: effective.mode }, [...effective.diagnostics, ...result.diagnostics]);
    if (json) emitReport(output, true);
    else {
      console.log(output.ok ? "Mensagem válida para a configuração atual." : "Mensagem inválida.");
      for (const item of output.diagnostics) console.error(`- ${item.code}: ${item.message}`);
      if (!output.ok) process.exitCode = 1;
    }
  } catch (error) {
    emitReport(report(null, [diagnostic("MESSAGE_INPUT", error.message)]), json);
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === scriptPath) await main();
