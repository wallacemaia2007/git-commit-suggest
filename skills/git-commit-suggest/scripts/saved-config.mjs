import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateConfig } from "./options.mjs";

const skillDirectory = path.dirname(path.dirname(fs.realpathSync(fileURLToPath(import.meta.url))));

export function readSavedConfig(directory = skillDirectory) {
  const configFile = path.join(directory, "config.json");
  if (!fs.existsSync(configFile)) throw new Error("A configuração ainda não foi concluída. Execute configure.mjs antes de continuar.");
  let stored;
  try { stored = JSON.parse(fs.readFileSync(configFile, "utf8")); }
  catch { throw new Error("Não foi possível ler a configuração. Execute configure.mjs para corrigi-la."); }
  if (stored?.setupCompleted !== true) throw new Error("A configuração ainda não foi concluída. Execute configure.mjs antes de continuar.");
  const { config, errors } = validateConfig(stored);
  if (errors.length) throw new Error("A configuração contém valores inválidos. Execute configure.mjs para corrigi-la.");
  return config;
}
