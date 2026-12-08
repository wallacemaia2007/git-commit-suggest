#!/usr/bin/env node
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { lintMessage } from "./lib/message.mjs";
import { serializeMessage } from "./lib/output-format.mjs";
export { lintMessage, validateMessage } from "./lib/message.mjs";
import { resolveConfig, parseAssignments } from "./lib/effective-config.mjs";
import { diagnostic, report, emitReport } from "./lib/diagnostics.mjs";

const scriptPath = fs.realpathSync(fileURLToPath(import.meta.url));

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  try {
    if (args.includes("--help")) { console.log("Usage: check [--file message.txt] [--json] [--format text|json] [--ci] [--mode compact|standard|detailed | --preset compact|detailed] [--set key=value]\nRead a message from a file, stdin or positional arguments. No configuration is written."); return; }
    let file, ci = false, preset, presentationMode, format;
    const assignments = [], positional = [];
    for (let index = 0; index < args.length; index++) {
      const value = args[index];
      if (value === "--") { positional.push(...args.slice(index + 1)); break; }
      if (value === "--file" && args[index + 1]) file = args[++index];
      else if (value === "--preset" && args[index + 1]) preset = args[++index];
      else if (value === "--mode" && args[index + 1]) presentationMode = args[++index];
      else if (value === "--format" && args[index + 1]) format = args[++index];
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
    if (format !== undefined && !["text", "json"].includes(format)) throw new Error("Unknown format; use text or json.");
    const effective = resolveConfig({ ci, preset, presentationMode, overrides: parseAssignments(assignments), allowOutsideRepository: true });
    const result = lintMessage(input, effective.config);
    const output = report({ subjectLength: Array.from(input.split(/\r?\n/)[0]).length, configOrigins: effective.origins, mode: effective.mode }, [...effective.diagnostics, ...result.diagnostics]);
    if (format && output.ok) output.data.message = serializeMessage(input, effective.config, format);
    if (json || format === "json") emitReport(output, true);
    else if (format === "text" && output.ok) console.log(output.data.message);
    else {
      console.log(output.ok ? "Mensagem válida para a configuração atual." : "Mensagem inválida.");
      for (const item of output.diagnostics) console.error(`- ${item.code}: ${item.message}`);
      if (!output.ok) process.exitCode = 1;
    }
  } catch (error) {
    emitReport(report(null, [diagnostic(error.code?.startsWith("CONFIG_") ? error.code : "MESSAGE_INPUT", error.message)]), json || args[args.indexOf("--format") + 1] === "json");
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === scriptPath) await main();
