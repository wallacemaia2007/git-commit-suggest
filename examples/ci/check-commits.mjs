#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

function git(cwd, args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 4 * 1024 * 1024 });
  if (result.status !== 0) throw new Error("Git range unavailable. Fetch both revisions and check the selected range.");
  return result.stdout;
}

export function checkCommits({ cwd = process.cwd(), checker, from, to } = {}) {
  if (!checker || !from || !to) throw new Error("Provide --checker, --from and --to.");
  const resolve = revision => git(cwd, ["rev-parse", "--verify", "--end-of-options", `${revision}^{commit}`]).trim();
  const range = `${resolve(from)}..${resolve(to)}`;
  const all = git(cwd, ["rev-list", "--reverse", range]).trim().split("\n").filter(Boolean);
  const selected = git(cwd, ["rev-list", "--reverse", "--no-merges", range]).trim().split("\n").filter(Boolean);
  if (selected.length > 200) throw new Error("Range exceeds 200 commits; narrow the selection.");
  const commits = selected.map(commit => {
    const message = git(cwd, ["show", "-s", "--format=%B", commit]);
    const result = spawnSync(process.execPath, [path.resolve(cwd, checker), "--ci", "--json"], { cwd, input: message, encoding: "utf8", windowsHide: true });
    let output;
    try { output = JSON.parse(result.stdout); } catch {}
    return { commit, ok: result.status === 0 && output?.ok === true, diagnostics: output?.diagnostics ?? [{ code: "CHECKER_FAILURE", severity: "error", message: "Checker did not return a valid report." }] };
  });
  const counts = { discovered: all.length, executed: commits.length, passed: commits.filter(item => item.ok).length, failed: commits.filter(item => !item.ok).length, skippedMerges: all.length - commits.length };
  return { schemaVersion: 1, ok: counts.failed === 0, counts, commits };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const args = process.argv.slice(2), options = {};
    for (let index = 0; index < args.length; index++) {
      if (!["--checker", "--from", "--to"].includes(args[index]) || !args[index + 1]) throw new Error("Use --checker <script> --from <base> --to <head>.");
      options[args[index].slice(2)] = args[++index];
    }
    const result = checkCommits(options);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
