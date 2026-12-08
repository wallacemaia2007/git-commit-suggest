import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { getDefaultConfig } from "../../skills/git-commit-suggest/scripts/options.mjs";

export function temporary(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gcs-fixture-"));
  assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir()));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}
export function git(cwd, ...args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
export function repository(t) {
  const root = temporary(t);
  git(root, "init", "-b", "main");
  git(root, "config", "core.autocrlf", "false");
  git(root, "config", "core.hooksPath", path.join(root, "no-hooks"));
  return root;
}
export function personal(t, changes = {}) {
  const root = temporary(t);
  fs.writeFileSync(path.join(root, "config.json"), JSON.stringify({ ...getDefaultConfig(), ...changes, setupCompleted: true }));
  return root;
}
export function write(root, file, text) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), text);
}
