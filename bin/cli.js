#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { findConfigureScript } from "./resolve-skill.mjs";

const repo = "wallacemaia2007/git-commit-suggest-skill";
const routes = { config: "configure.mjs", check: "check-message.mjs", context: "prepare-context.mjs", plan: "check-plan.mjs", doctor: "doctor.mjs" };
const help = `Usage: git-commit-suggest [config|check|context|plan|doctor] [options]

  (no command)  Install the skill and open configuration
  config        Configure preferences; --project or --effective --json
  check         Validate stdin, arguments or --file; --json and --ci supported
  context       Collect scoped Git context; --source and --preset supported
  plan check    Check a saved commit plan against the live selection
  doctor        Diagnose installed copies and effective configuration

Select an installation with -a <agent> and/or -g (global).
Pass literal repository paths after -- to context. Read commands make no Git changes.`;
const details = {
  config: "config [--print|--terminal|--set key=value|--init --project|--effective --json]",
  check: "check [--file message.txt] [--json] [--format text|json] [--ci] [--mode compact|standard|detailed | --preset compact|detailed] [--set key=value]",
  context: "context [--source auto|staged|unstaged|all] [--mode compact|standard|detailed | --preset compact|detailed] [--set key=value] [--history] [--max-chars N] [--max-file-chars N] [-- paths...]",
  plan: "plan check --file plan.json [--json] [--ci]",
  doctor: "doctor [--json]"
};
const args = process.argv.slice(2);
function fail(code, message) {
  if (args.includes("--json")) console.log(JSON.stringify({ schemaVersion: 1, ok: false, diagnostics: [{ code, severity: "error", message }], data: null }));
  else console.error(message);
  process.exit(1);
}
if (["--help", "-h", "help"].includes(args[0])) { console.log(help); process.exit(0); }
let command = null;
if (args[0] && !args[0].startsWith("-")) {
  if (!Object.hasOwn(routes, args[0])) fail("CLI_UNKNOWN_COMMAND", "Comando desconhecido. Use --help para consultar os comandos disponíveis.");
  command = args.shift();
}
const delimiter = args.indexOf("--");
if (command && (delimiter < 0 ? args : args.slice(0, delimiter)).some(value => ["--help", "-h"].includes(value))) { console.log(`Usage: git-commit-suggest ${details[command]}`); process.exit(0); }
const installFlags = [], rest = [];
let agent;
for (let index = 0; index < args.length; index++) {
  const value = args[index];
  if (value === "--") { rest.push(...args.slice(index)); break; }
  if (value === "-g" || value === "--global" || value === "-y") installFlags.push(value === "--global" ? "-g" : value);
  else if (["-a", "--agent"].includes(value) || value.startsWith("-a=") || value.startsWith("--agent=")) {
    const selected = value.includes("=") ? value.slice(value.indexOf("=") + 1) : args[++index];
    if (!selected || !/^[a-z0-9-]+$/.test(selected)) fail("CLI_AGENT", "Informe um identificador de agente válido após -a ou --agent.");
    agent ??= selected;
    installFlags.push("-a", selected);
  } else rest.push(value);
}
if (!command) {
  const known = new Set(["--set", "--print", "--defaults", "--terminal", "--no-open"]);
  for (let index = 0; index < rest.length; index++) {
    if (!known.has(rest[index])) fail("CLI_ARGUMENT", "Argumento desconhecido. Use --help antes de instalar.");
    if (rest[index] === "--set" && !rest[++index]) fail("CLI_ARGUMENT", "Informe chave=valor após --set.");
  }
  const install = spawnSync("npx", ["skills", "add", repo, "--skill", "git-commit-suggest", ...installFlags], { stdio: "inherit", shell: process.platform === "win32", windowsHide: true });
  if (install.error || install.status !== 0) process.exit(install.status ?? 1);
}
const rootResult = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8", windowsHide: true });
const projectRoot = rootResult.status === 0 ? rootResult.stdout.replace(/\r?\n$/, "") : undefined;
const scripts = findConfigureScript({ agent, global: installFlags.includes("-g"), cwd: process.cwd(), projectRoot, home: os.homedir(), exists: fs.existsSync });
const script = scripts[0];
const bundledCI = ["check", "plan"].includes(command) && rest.includes("--ci") && !agent && !installFlags.includes("-g");
if (!script && command !== "doctor" && !bundledCI) fail("INSTALLATION_MISSING", "Não encontrei a skill instalada. Confira os destinos do comando skills add.");
if ((!command || command === "config") && scripts.length > 1) console.warn(`Aviso: vou configurar a cópia em "${script}". Para configurar as outras, execute: ${scripts.slice(1).map(candidate => `node ${candidate}`).join("; ")}`);
const target = command === "doctor" || bundledCI ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../skills/git-commit-suggest/scripts", routes[command]) : path.join(path.dirname(script), routes[command ?? "config"]);
if (!fs.existsSync(target)) fail("INSTALLATION_OUTDATED", "Esta cópia da skill não oferece o comando. Atualize a instalação selecionada.");
const result = spawnSync(process.execPath, [target, ...rest], { stdio: "inherit", windowsHide: true, env: command === "doctor" ? { ...process.env, GCS_INSTALLATIONS: JSON.stringify(scripts) } : process.env });
if (result.error) fail("CLI_EXECUTION", "Não foi possível executar o helper selecionado.");
process.exit(result.status ?? 1);
