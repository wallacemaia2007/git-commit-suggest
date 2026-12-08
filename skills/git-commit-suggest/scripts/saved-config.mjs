import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDefaultConfig, validateConfig } from "./options.mjs";

const skillDirectory = path.dirname(path.dirname(fs.realpathSync(fileURLToPath(import.meta.url))));

const invalid = (code, message) => Object.assign(new Error(message), { code });
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);

export function inspectSavedConfig(directory = skillDirectory) {
  let text;
  try { text = fs.readFileSync(path.join(directory, "config.json"), "utf8"); }
  catch (error) {
    if (error.code === "ENOENT") return { state: "absent", config: getDefaultConfig() };
    throw invalid("CONFIG_READ", "Não foi possível ler a configuração pessoal.");
  }
  let stored;
  try { stored = JSON.parse(text.replace(/^\uFEFF/, "")); }
  catch { throw invalid("CONFIG_JSON", "JSON da configuração pessoal inválido; nenhum valor foi sobrescrito."); }
  if (!object(stored) || (stored.configVersion !== undefined && stored.configVersion !== 1) ||
      (stored.setupCompleted !== undefined && typeof stored.setupCompleted !== "boolean") ||
      ["detailCount", "scope"].some(key => stored[key] !== undefined && !object(stored[key]))) {
    throw invalid("CONFIG_SCHEMA", "Estrutura ou versão da configuração pessoal inválida.");
  }
  const { config, errors } = validateConfig(stored, { legacy: true });
  if (errors.length) throw invalid("CONFIG_VALUES", "A configuração pessoal contém valores inválidos; use o configurador explicitamente para corrigi-la.");
  return { state: stored.setupCompleted === true ? "saved" : "incomplete", config };
}

export function readSavedConfig(directory) {
  return inspectSavedConfig(directory).config;
}
