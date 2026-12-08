import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { collectContext } from "../skills/git-commit-suggest/scripts/prepare-context.mjs";
import { repository, temporary, write, git } from "./helpers/fixture.mjs";

const commit = cwd => {
  git(cwd, "add", ".");
  git(cwd, "-c", "user.name=Platform Test", "-c", "user.email=platform@example.test", "commit", "--no-gpg-sign", "-m", "fixture");
};

test("CLI finds a project installation from an aliased Unicode subdirectory", t => {
  const cwd = repository(t), outer = temporary(t), alias = path.join(outer, "linked project");
  const installed = path.join(cwd, ".agents", "skills", "git-commit-suggest");
  fs.cpSync(path.resolve("skills/git-commit-suggest"), installed, { recursive: true, filter: file => path.basename(file) !== "config.json" });
  write(cwd, "src/ação com espaço/file", "fixture");
  fs.symlinkSync(cwd, alias, process.platform === "win32" ? "junction" : "dir");
  const result = spawnSync(process.execPath, [path.resolve("bin/cli.js"), "config", "-a", "codex", "--effective", "--json"], {
    cwd: path.join(alias, "src", "ação com espaço"), encoding: "utf8", windowsHide: true
  });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const report = JSON.parse(result.stdout);
  assert.equal(report.ok, true);
  assert.equal(report.data.personalState, "absent");
  assert.equal(fs.existsSync(path.join(installed, "config.json")), false);
});

test("linked worktrees keep root-relative selection and separate snapshots", t => {
  const cwd = repository(t), outer = temporary(t), worktree = path.join(outer, "worktree with spaces");
  write(cwd, "src/file.js", "initial\n"); commit(cwd);
  git(cwd, "worktree", "add", "--detach", worktree, "HEAD");
  write(worktree, "src/file.js", "worktree change\n");
  const selected = collectContext({ cwd: path.join(worktree, "src"), paths: ["src/file.js"] });
  assert.deepEqual(selected.changes.map(c => c.path), ["src/file.js"]);
  assert.match(selected.changes[0].patch, /worktree change/);
  assert.equal(collectContext({ cwd }).empty, true);
});

test("submodule changes stay metadata patches rather than recursively reading nested files", t => {
  const cwd = repository(t), module = repository(t);
  write(cwd, "README.md", "parent\n"); commit(cwd);
  write(module, "nested.js", "nested content\n"); commit(module);
  git(cwd, "-c", "protocol.file.allow=always", "submodule", "add", module, "vendor/example");
  const context = collectContext({ cwd, source: "staged", paths: ["vendor/example"] });
  assert.equal(context.changes.length, 1);
  assert.equal(context.changes[0].path, "vendor/example");
  assert.match(context.changes[0].patch, /Subproject commit/);
  assert.doesNotMatch(JSON.stringify(context), /nested content/);
});
