#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDefaultConfig, validateConfig } from "./options.mjs";

const scriptPath = fs.realpathSync(fileURLToPath(import.meta.url));
const skillDirectory = path.dirname(path.dirname(scriptPath));

function readConfig() {
  const configFile = path.join(skillDirectory, "config.json");
  if (!fs.existsSync(configFile)) throw new Error("A configuração ainda não foi concluída. Execute configure.mjs antes de validar.");
  const stored = JSON.parse(fs.readFileSync(configFile, "utf8"));
  if (stored.setupCompleted !== true) throw new Error("A configuração ainda não foi concluída. Execute configure.mjs antes de validar.");
  const { config, errors } = validateConfig(stored);
  if (errors.length) throw new Error("A configuração contém valores inválidos. Execute configure.mjs para corrigi-la.");
  return config;
}

export function validateMessage(message, config = getDefaultConfig()) {
  const errors = [];
  const normalized = String(message).replace(/\r\n?/g, "\n").trimEnd();
  const lines = normalized.split("\n");
  const subject = lines[0] ?? "";
  const subjectMatch = subject.match(/^([a-z][a-z0-9-]*)(?:\(([^()]+)\))?(!)?: (.+)$/);

  if (!subjectMatch || !subjectMatch[4].trim()) {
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
  } else {
    errors.push(`Inclua de ${config.detailCount.min} a ${config.detailCount.max} bullets de detalhes.`);
  }

  return { valid: errors.length === 0, errors };
}

async function main() {
  try {
    const input = process.argv.slice(2).join(" ") || fs.readFileSync(0, "utf8");
    if (!input.trim()) throw new Error("Informe uma mensagem como argumento ou pela entrada padrão (stdin).");
    const result = validateMessage(input, readConfig());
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
