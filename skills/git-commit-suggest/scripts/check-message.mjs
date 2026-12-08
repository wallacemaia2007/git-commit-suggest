#!/usr/bin/env node
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { getDefaultConfig } from "./options.mjs";
import { readSavedConfig } from "./saved-config.mjs";
import { resolveConfig } from "./lib/effective-config.mjs";
import { git } from "./lib/git.mjs";
import { diagnostic } from "./lib/diagnostics.mjs";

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
  try {
    const input = process.argv.slice(2).join(" ") || fs.readFileSync(0, "utf8");
    if (!input.trim()) throw new Error("Informe uma mensagem como argumento ou pela entrada padrão (stdin).");
    const config = git(process.cwd(), ["rev-parse", "--show-toplevel"], { optional: true }) ? resolveConfig().config : readSavedConfig();
    const result = validateMessage(input, config);
    if (result.valid) {
      console.log("Mensagem válida para a configuração atual.");
      return;
    }
    console.error(`Mensagem inválida (${result.errors.length} ${result.errors.length === 1 ? "problema" : "problemas"}):`);
    for (const error of result.errors) console.error(`- ${error}`);
    process.exitCode = 1;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === scriptPath) await main();
