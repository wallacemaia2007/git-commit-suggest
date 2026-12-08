import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getDefaultConfig, options, getValue, setValue, validateConfig } from "../options.mjs";
import { inspectSavedConfig } from "../saved-config.mjs";
import { gitRoot, git } from "./git.mjs";
import { diagnostic } from "./diagnostics.mjs";
import { readConventions } from "./conventions.mjs";
import { presentationPreset } from "./output-format.mjs";

export const projectFileName = ".git-commit-suggest.json";
export const presets = { compact: { detailCount: { min: 0, max: 0 } }, detailed: { detailCount: { min: 2, max: 4 } } };
const record = value => value !== null && typeof value === "object" && !Array.isArray(value);

export function globRegex(pattern) {
  if (typeof pattern !== "string" || !pattern || pattern.startsWith("/") || pattern.includes("\\") || pattern.split("/").includes("..") || /[\[\]{}!]/.test(pattern)) throw new Error("Padrão de scope inválido. Use caminhos relativos com *, ** ou ?.");
  let expression = "";
  for (let index = 0; index < pattern.length; index++) {
    const character = pattern[index];
    if (character === "*" && pattern[index + 1] === "*") {
      index++;
      if (pattern[index + 1] === "/") { expression += "(?:.*/)?"; index++; }
      else expression += ".*";
    } else if (character === "*") expression += "[^/]*";
    else if (character === "?") expression += "[^/]";
    else expression += character.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${expression}$`);
}

export function validateProject(input) {
  if (!record(input)) throw new Error("A configuração do projeto precisa ser um objeto JSON.");
  const allowed = new Set(["configVersion", ...options.map(option => option.key.split(".")[0]), "policy", "scopeMappings"]);
  for (const key of Object.keys(input)) if (!allowed.has(key)) throw new Error(`Campo de projeto desconhecido: ${key}`);
  if (input.configVersion !== undefined && input.configVersion !== 1) throw new Error("configVersion do projeto não suportada.");
  for (const [key, children] of [["scope", ["allow", "autoDetect"]], ["detailCount", ["min", "max"]]]) {
    if (input[key] !== undefined && (!record(input[key]) || Object.keys(input[key]).some(child => !children.includes(child)))) throw new Error(`Objeto inválido: ${key}`);
  }
  const checked = validateConfig(input);
  if (checked.errors.length) throw new Error(`Preferência de projeto inválida: ${checked.errors.map(item => item.key).join(", ")}`);
  if (input.policy !== undefined) {
    if (!record(input.policy)) throw new Error("policy precisa ser um objeto.");
    for (const [key, value] of Object.entries(input.policy)) {
      if (["allowedTypes", "allowedScopes"].includes(key)) {
        if (!Array.isArray(value) || value.length === 0 || value.some(item => typeof item !== "string" || !item.trim() || /[\r\n()]/.test(item)) ||
          (key === "allowedTypes" && value.some(item => !/^[a-z][a-z0-9-]*$/.test(item)))) throw new Error(`policy.${key} inválido.`);
      } else if (key === "maxSubjectLength") {
        if (!Number.isInteger(value) || value < 40 || value > 100) throw new Error("policy.maxSubjectLength inválido.");
      } else throw new Error(`Regra de projeto desconhecida: policy.${key}`);
    }
  }
  if (input.scopeMappings !== undefined) {
    if (!Array.isArray(input.scopeMappings)) throw new Error("scopeMappings precisa ser uma lista.");
    for (const mapping of input.scopeMappings) {
      if (!record(mapping) || Object.keys(mapping).some(key => !["pattern", "scope"].includes(key)) || typeof mapping.scope !== "string" || !mapping.scope.trim() || /[\r\n()]/.test(mapping.scope)) throw new Error("Mapeamento de scope inválido.");
      globRegex(mapping.pattern);
      if (input.policy?.allowedScopes && !input.policy.allowedScopes.includes(mapping.scope)) throw new Error("Scope mapeado não permitido pela policy.");
    }
  }
  return structuredClone(input);
}

export function readProject(root) {
  const file = path.join(root, projectFileName);
  if (!fs.existsSync(file)) return {};
  let input;
  try { input = JSON.parse(fs.readFileSync(file, "utf8")); }
  catch { throw new Error("Não foi possível ler .git-commit-suggest.json. Confira o JSON."); }
  return validateProject(input);
}

export function parseAssignments(assignments, project = false) {
  const result = {};
  for (const assignment of assignments) {
    const separator = assignment.indexOf("=");
    const key = assignment.slice(0, separator);
    const raw = assignment.slice(separator + 1);
    const option = options.find(item => item.key === key);
    if (separator < 1 || (!option && !(project && ["policy", "scopeMappings"].includes(key)))) throw new Error("Use --set com uma propriedade conhecida e um valor.");
    let value = raw;
    if (!option) { try { value = JSON.parse(raw); } catch { throw new Error(`JSON inválido para ${key}.`); } }
    else if (option.type === "number") value = Number(raw);
    else if (option.type === "confirm") value = raw === "true" ? true : raw === "false" ? false : raw;
    setValue(result, key, value);
  }
  // Partial preferences are validated after merging, so min/max can be changed independently.
  return result;
}

function layer(config, input, label, origins) {
  for (const option of options) {
    const value = getValue(input, option.key);
    if (value !== undefined) { setValue(config, option.key, value); origins[option.key] = label; }
  }
}

export function resolveConfig({ cwd = process.cwd(), personalDirectory, ci = false, preset, presentationMode, overrides = {}, history = false, historyLimit = 20, allowOutsideRepository = false } = {}) {
  preset = presentationPreset(presentationMode, preset);
  const personalState = ci ? { state: "ignored", config: {} } : inspectSavedConfig(personalDirectory);
  const personal = personalState.state === "absent" ? {} : personalState.config;
  const root = allowOutsideRepository ? git(cwd, ["rev-parse", "--show-toplevel"], { optional: true })?.replace(/\r?\n$/, "") ?? null : gitRoot(cwd);
  const project = root ? readProject(root) : {};
  const config = getDefaultConfig({ legacy: ci || personalState.state !== "absent" });
  const origins = Object.fromEntries(options.map(option => [option.key, "defaults"]));
  layer(config, personal, "personal", origins);
  layer(config, project, "project", origins);
  if (preset !== undefined) {
    if (!Object.hasOwn(presets, preset)) throw new Error("Perfil desconhecido. Use compact ou detailed.");
    layer(config, presets[preset], `preset:${preset}`, origins);
  }
  layer(config, overrides, "request", origins);
  const checked = validateConfig(config);
  if (checked.errors.length) throw new Error(`Configuração efetiva inválida: ${checked.errors.map(item => item.key).join(", ")}`);
  const policy = project.policy ?? {};
  const conventions = root ? readConventions(root, { history, historyLimit }) : { source: null, rules: [], diagnostics: [] };
  const diagnostics = [...conventions.diagnostics];
  if (personalState.state === "incomplete") diagnostics.push(diagnostic("CONFIG_SETUP_OPTIONAL", "Preferências existentes usadas em memória; configuração não marcada como salva.", { severity: "warning" }));
  const mappings = project.scopeMappings ?? [];
  for (let index = 0; index < mappings.length; index++) {
    const prefix = mappings[index].pattern.split(/[?*]/)[0];
    if (mappings.slice(0, index).some(mapping => { const previous = mapping.pattern.split(/[?*]/)[0]; return prefix.startsWith(previous) || previous.startsWith(prefix); })) {
      diagnostics.push(diagnostic("SCOPE_MAPPING_OVERLAP", "Mapeamentos podem se sobrepor; vence o primeiro declarado.", { severity: "warning", field: `scopeMappings.${index}` }));
    }
  }
  return { schemaVersion: 1, root, config: { ...checked.config, policy, conventionRules: conventions.rules }, origins, personalState: personalState.state, presentationMode: presentationMode ?? preset ?? "standard", policy, scopeMappings: mappings, conventions, diagnostics, mode: ci ? "ci" : "interactive" };
}

export function suggestScope(files, effective) {
  if (!effective.config.scope.allow || !effective.config.scope.autoDetect || !files.length) return null;
  const scopes = files.map(file => effective.scopeMappings.find(mapping => globRegex(mapping.pattern).test(file))?.scope);
  return scopes.every(scope => scope && scope === scopes[0]) ? scopes[0] : null;
}

export function writeProject({ cwd = process.cwd(), init = false, assignments = [] } = {}) {
  const root = gitRoot(cwd);
  const file = path.join(root, projectFileName);
  if (init && fs.existsSync(file)) throw new Error("A configuração do projeto já existe; use --set para ajustá-la.");
  if (!init && !assignments.length) throw new Error("Use --init ou --set com --project.");
  const current = init ? { configVersion: 1 } : readProject(root);
  const changes = parseAssignments(assignments, true);
  const input = { ...current, ...changes };
  for (const key of ["detailCount", "scope"]) if (changes[key]) input[key] = { ...current[key], ...changes[key] };
  const config = validateProject(input);
  const temporary = path.join(root, `.git-commit-suggest-${crypto.randomBytes(8).toString("hex")}.tmp`);
  try { fs.writeFileSync(temporary, `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 }); fs.renameSync(temporary, file); }
  finally { if (fs.existsSync(temporary)) fs.unlinkSync(temporary); }
  return { path: file, config };
}
