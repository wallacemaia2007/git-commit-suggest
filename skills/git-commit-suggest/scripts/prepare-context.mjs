#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveConfig, parseAssignments, suggestScope } from "./lib/effective-config.mjs";
import { git } from "./lib/git.mjs";
import { allocateContent, roleOf, previewPatch, textPattern } from "./lib/context-content.mjs";
import { identifyChange, snapshotId } from "./lib/snapshot.mjs";

const scriptPath = fs.realpathSync(fileURLToPath(import.meta.url));
const sources = ["auto", "staged", "unstaged", "all"];
const help = `Usage: node <skill-dir>/scripts/prepare-context.mjs [options] [-- paths...]

Collect read-only Git context as JSON. Personal configuration is optional.
  --mode compact|standard|detailed  Temporary detail level (or use --preset)
  --source auto|staged|unstaged|all  Default: auto (staged, otherwise unstaged + new files)
  --max-chars NUMBER               Content budget, 1000–200000 (default: 24000)
  --max-file-chars NUMBER          Per-file limit (default: 8000, at most total budget)
  -- paths...                      Literal paths relative to the repository root
  --help                           Show this help

Generated and likely sensitive files are listed without content. This is not a secret scanner.
Exit codes: 0 context collected (including an empty selection), 1 error, 2 unresolved conflicts.`;

function changedFiles(cwd, source, pathspec) {
  const flags = source === "staged" ? ["--cached"] : [];
  const fields = git(cwd, ["diff", ...flags, "--no-ext-diff", "--no-textconv", "--name-status", "-z", "--find-renames", "--", ...pathspec]).split("\0");
  const changes = [];
  for (let index = 0; fields[index];) {
    const status = fields[index++];
    const firstPath = fields[index++];
    const renamed = /^[RC]/.test(status);
    changes.push({ source, status, path: renamed ? fields[index++] : firstPath, ...(renamed ? { previousPath: firstPath } : {}) });
  }
  return changes;
}

function omissionReason(file) {
  const name = path.posix.basename(file);
  if (!/\.(?:example|sample|template)$/i.test(name) &&
    /^(?:\.env(?:\..*)?|\.npmrc|\.pypirc|credentials(?:\..*)?|secrets?\.(?:json|ya?ml)|id_(?:rsa|ed25519)|.*\.(?:pem|p12|pfx|key))$/i.test(name)) return "sensitive-path";
  if (/(^|\/)(?:node_modules|dist|build|coverage)\//.test(file) || /\.min\.(?:js|css)$/.test(name) ||
    ["package-lock.json", "pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb", "Cargo.lock", "composer.lock", "poetry.lock", "Gemfile.lock"].includes(name)) return "generated";
  return null;
}

function readNewFile(root, file, budget) {
  const absolute = path.join(root, file);
  const stat = fs.lstatSync(absolute);
  if (!stat.isFile()) return { omitted: "non-regular-file" };
  const descriptor = fs.openSync(absolute, "r");
  try {
    const buffer = Buffer.alloc(Math.min(stat.size, budget * 4 + 4));
    const count = fs.readSync(descriptor, buffer, 0, buffer.length, 0);
    const bytes = buffer.subarray(0, count);
    if (bytes.includes(0)) return { omitted: "binary" };
    const text = bytes.toString("utf8");
    return { content: text.slice(0, budget), truncated: count < stat.size || text.length > budget };
  } finally { fs.closeSync(descriptor); }
}

export function collectContext({ cwd = process.cwd(), source = "auto", paths = [], maxChars = 24000, maxFileChars = Math.min(8000, maxChars) } = {}) {
  if (!sources.includes(source)) throw new Error(`Source inválido: use ${sources.join(", ")}.`);
  if (!Number.isInteger(maxChars) || maxChars < 1000 || maxChars > 200000) throw new Error("--max-chars deve ser um inteiro entre 1000 e 200000.");
  if (!Number.isInteger(maxFileChars) || maxFileChars < 1 || maxFileChars > maxChars) throw new Error("--max-file-chars deve ser um inteiro positivo até --max-chars.");
  const root = git(cwd, ["rev-parse", "--show-toplevel"]).trimEnd();
  const pathspec = paths.map(file => `:(literal)${file}`);
  const staged = changedFiles(root, "staged", pathspec);
  const unstaged = changedFiles(root, "unstaged", pathspec);
  const untracked = git(root, ["ls-files", "--others", "--exclude-standard", "-z", "--", ...pathspec])
    .split("\0").filter(Boolean).map(file => ({ source: "untracked", status: "?", path: file }));
  const conflicts = [...new Set(git(root, ["ls-files", "--unmerged", "-z", "--", ...pathspec])
    .split("\0").filter(Boolean).map(record => record.slice(record.indexOf("\t") + 1)))];
  const selectedSource = source === "auto" ? (staged.length ? "staged" : "unstaged") : source;
  const changes = selectedSource === "staged" ? staged : selectedSource === "unstaged" ? [...unstaged, ...untracked] : [...staged, ...unstaged, ...untracked];
  const context = {
    schemaVersion: 1, repository: root, source: selectedSource, paths,
    counts: { staged: staged.length, unstaged: unstaged.length, untracked: untracked.length },
    empty: changes.length === 0 && conflicts.length === 0, blocked: conflicts.length > 0, conflicts, changes: [], truncated: false
  };
  if (context.blocked) return context;

  const candidates = [];
  for (const change of changes) {
    const omission = omissionReason(change.path) || (change.previousPath && omissionReason(change.previousPath));
    let detail;
    if (omission) detail = { omitted: omission };
    else if (change.source === "untracked") detail = readNewFile(root, change.path, maxFileChars);
    else {
      const flags = change.source === "staged" ? ["--cached"] : [];
      const files = [...new Set([change.previousPath, change.path].filter(Boolean))].map(file => `:(literal)${file}`);
      const patch = git(root, ["diff", ...flags, "--no-ext-diff", "--no-textconv", "--no-color", "--find-renames", "--submodule=short", "--", ...files]);
      detail = { patch, truncated: false, textPattern: textPattern(patch) };
    }
    const role = roleOf(change.path);
    candidates.push({ change: { ...change, ...identifyChange(root, change, detail) }, detail, role, length: (detail.patch ?? detail.content ?? "").length, priority: change.source === "untracked" || role === "test" ? 0 : role === "source" ? 1 : 2 });
  }
  const allocations = allocateContent(candidates, maxChars, maxFileChars);
  context.budget = { maxChars, maxFileChars, includedChars: 0 };
  context.coverage = { selected: changes.length, complete: 0, partial: 0, omitted: 0 };
  for (let index = 0; index < candidates.length; index++) {
    const { change, detail, role, length } = candidates[index];
    const limit = allocations[index];
    const included = detail.patch !== undefined ? previewPatch(detail.patch, limit) : detail.content?.slice(0, limit);
    const truncated = !detail.omitted && (detail.truncated || length > limit);
    const reason = detail.omitted ?? (truncated ? (detail.truncated || length > maxFileChars ? "per-file-limit" : "total-budget") : "complete");
    const entry = { ...change, role, ...detail, truncated: Boolean(truncated) };
    if (detail.patch !== undefined) entry.patch = included;
    if (detail.content !== undefined) entry.content = included;
    if (!detail.omitted && limit === 0 && length) entry.omitted = "budget";
    entry.contentInfo = { includedChars: included?.length ?? 0, availableChars: detail.truncated ? null : length, reason };
    if (truncated) entry.readMore = { script: "prepare-context.mjs", args: ["--source", change.source === "untracked" ? "unstaged" : change.source, "--max-chars", "200000", "--max-file-chars", "200000", "--", change.path] };
    context.truncated ||= Boolean(truncated);
    context.budget.includedChars += included?.length ?? 0;
    context.coverage[entry.omitted ? "omitted" : truncated ? "partial" : "complete"]++;
    context.changes.push(entry);
  }
  context.snapshotId = snapshotId(root, context.changes);
  return context;
}

function main(args) {
  const delimiter = args.indexOf("--");
  if ((delimiter === -1 ? args : args.slice(0, delimiter)).includes("--help")) { console.log(help); return; }
  const options = { paths: [] };
  const assignments = [];
  let preset;
  let presentationMode;
  let history = false;
  for (let index = 0; index < args.length; index++) {
    if (args[index] === "--") { options.paths = args.slice(index + 1); break; }
    if (args[index] === "--source" && args[index + 1]) options.source = args[++index];
    else if (args[index] === "--preset" && args[index + 1]) preset = args[++index];
    else if (args[index] === "--mode" && args[index + 1]) presentationMode = args[++index];
    else if (args[index] === "--history") history = true;
    else if (args[index] === "--set" && args[index + 1]) assignments.push(args[++index]);
    else if (args[index] === "--max-chars" && args[index + 1]) options.maxChars = Number(args[++index]);
    else if (args[index] === "--max-file-chars" && args[index + 1]) options.maxFileChars = Number(args[++index]);
    else throw new Error("Argumento inválido. Use --help; informe arquivos depois de --.");
  }
  const effective = resolveConfig({ preset, presentationMode, history, overrides: parseAssignments(assignments) });
  const context = collectContext(options);
  console.log(JSON.stringify({ ...context, config: effective.config, configOrigins: effective.origins, presentationMode: effective.presentationMode, conventions: effective.conventions, diagnostics: effective.diagnostics, suggestedScope: suggestScope(context.changes.map(change => change.path), effective) }, null, 2));
  if (context.blocked) process.exitCode = 2;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === scriptPath) {
  try { main(process.argv.slice(2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
