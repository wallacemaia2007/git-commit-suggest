#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { findConfigureScript } from "./resolve-skill.mjs";

const repo = "wallacemaia2007/git-commit-suggest-skill";
const args = process.argv.slice(2);
if (args[0] && !args[0].startsWith("-") && !["config", "check", "context", "plan", "help"].includes(args[0])) {
  console.error("Comando desconhecido. Use --help para consultar os comandos disponíveis.");
  process.exit(1);
}
if (["--help", "-h", "help"].includes(args[0])) {
  console.log(`Usage: git-commit-suggest [config|check|context] [options]

  (no command)  Install the skill and open configuration
  config        Configure an installed skill (--print, --set, --terminal)
  check         Validate a commit message from stdin
  context       Collect Git context as JSON (--source auto|staged|unstaged|all)

Select an installation with -a <agent> and/or -g (global).
Pass literal repository paths after -- to context. No Git changes are made.`);
  process.exit(0);
}
const configOnly = args[0] === "config";
const checkOnly = args[0] === "check";
const contextOnly = args[0] === "context";
const planOnly = args[0] === "plan";
if (configOnly || checkOnly || contextOnly || planOnly) args.shift();
const installFlags = [];
const rest = [];
for (let index = 0; index < args.length; index++) {
  const value = args[index];
  if (value === "--") { rest.push(...args.slice(index)); break; }
  if (value === "-g" || value === "-y" || value.startsWith("-a=") || value.startsWith("--agent=")) installFlags.push(value);
  else if (value === "-a" || value === "--agent") { installFlags.push(value); if (args[index + 1] && !args[index + 1].startsWith("-")) installFlags.push(args[++index]); }
  else rest.push(value);
}
if (!configOnly && !checkOnly && !contextOnly && !planOnly) {
  const install = spawnSync("npx", ["skills", "add", repo, "--skill", "git-commit-suggest", ...installFlags], { stdio: "inherit", shell: process.platform === "win32" });
  if (install.error) throw install.error;
  if (install.status !== 0) process.exit(install.status ?? 1);
}
const home = os.homedir();
let agent;
for (let index = 0; index < installFlags.length; index++) {
  const value = installFlags[index];
  if (value.startsWith("-a=")) { agent = value.slice(3); break; }
  if (value.startsWith("--agent=")) { agent = value.slice("--agent=".length); break; }
  if ((value === "-a" || value === "--agent") && installFlags[index + 1]) { agent = installFlags[index + 1]; break; }
}
const scripts = findConfigureScript({ agent, global: installFlags.includes("-g"), cwd: process.cwd(), home, exists: fs.existsSync });
const script = scripts[0];
if (!script) { console.error("Não encontrei a skill instalada. Confira os destinos do comando skills add."); process.exit(1); }
if (!checkOnly && !contextOnly && !planOnly && scripts.length > 1) console.warn(`Aviso: vou configurar a c\u00f3pia em "${script}". Para configurar as outras, execute: ${scripts.slice(1).map(candidate => `node ${candidate}`).join("; ")}`);
const target = script.replace(/configure\.mjs$/, checkOnly ? "check-message.mjs" : contextOnly ? "prepare-context.mjs" : planOnly ? "check-plan.mjs" : "configure.mjs");
if (!fs.existsSync(target)) { console.error("Esta cópia da skill não oferece o comando. Atualize a instalação selecionada."); process.exit(1); }
const configure = spawnSync(process.execPath, [target, ...rest], { stdio: "inherit" });
if (configure.error) throw configure.error;
process.exit(configure.status ?? 1);
