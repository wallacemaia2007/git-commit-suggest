import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { checkCommits } from "../examples/ci/check-commits.mjs";
import { repository, temporary, write, git } from "./helpers/fixture.mjs";

const checker = path.resolve("skills/git-commit-suggest/scripts/check-message.mjs");
const sourceSkill = path.resolve("skills/git-commit-suggest");
const commitArgs = ["-c", "user.name=Test", "-c", "user.email=test@example.test", "commit", "--no-gpg-sign"];

test("optional commit-msg hook rejects invalid messages and never rewrites them", t => {
  const cwd = repository(t);
  fs.cpSync(sourceSkill, path.join(cwd, ".agents", "skills", "git-commit-suggest"), { recursive: true });
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ detailCount: { min: 0 }, policy: { allowedTypes: ["fix"] } }));
  write(cwd, "file", "one");
  git(cwd, "add", ".");
  const hooks = path.join(cwd, ".git", "hooks");
  git(cwd, "config", "core.hooksPath", hooks);
  fs.copyFileSync("examples/hooks/commit-msg", path.join(hooks, "commit-msg"));
  fs.chmodSync(path.join(hooks, "commit-msg"), 0o755);
  const env = { ...process.env, GIT_COMMIT_SUGGEST_NODE: process.execPath.replaceAll("\\", "/") };
  const invalid = spawnSync("git", [...commitArgs, "-m", "feat: add behavior"], { cwd, env, encoding: "utf8" });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /MESSAGE_TYPE_POLICY/);
  assert.equal(fs.readFileSync(path.join(cwd, ".git", "COMMIT_EDITMSG"), "utf8"), "feat: add behavior\n");
  const valid = spawnSync("git", [...commitArgs, "-m", "fix: repair behavior"], { cwd, env, encoding: "utf8" });
  assert.equal(valid.status, 0, valid.stderr);
});

test("CI range checker propagates message failures without exposing message content", t => {
  const cwd = repository(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ detailCount: { min: 0 }, policy: { allowedTypes: ["fix"] } }));
  write(cwd, "file", "one"); git(cwd, "add", "."); git(cwd, ...commitArgs, "-m", "docs: initial fixture");
  const base = git(cwd, "rev-parse", "HEAD").trim();
  write(cwd, "file", "two"); git(cwd, "add", "."); git(cwd, ...commitArgs, "-m", "fix: repair behavior");
  write(cwd, "file", "three"); git(cwd, "add", "."); git(cwd, ...commitArgs, "-m", "feat: SENSITIVE_SUBJECT_FIXTURE");
  const result = checkCommits({ cwd, checker, from: base, to: "HEAD" });
  assert.equal(result.ok, false);
  assert.deepEqual(result.counts, { discovered: 2, executed: 2, passed: 1, failed: 1, skippedMerges: 0 });
  assert.doesNotMatch(JSON.stringify(result), /SENSITIVE_SUBJECT_FIXTURE/);
});

test("editor process task and bundled CI CLI work without personal setup", t => {
  const cwd = repository(t), output = temporary(t);
  fs.cpSync(sourceSkill, path.join(cwd, ".agents", "skills", "git-commit-suggest"), { recursive: true });
  fs.rmSync(path.join(cwd, ".agents", "skills", "git-commit-suggest", "config.json"), { force: true });
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ detailCount: { min: 0 } }));
  write(output, "message.txt", "docs: correct installation example\n");
  const tasks = JSON.parse(fs.readFileSync("examples/vscode/tasks.json", "utf8"));
  const task = tasks.tasks[0];
  assert.equal(task.type, "process");
  const args = task.args.map(value => value.replace("${workspaceFolder}", cwd).replace("${input:commitMessageFile}", path.join(output, "message.txt")));
  const result = spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const bundled = spawnSync(process.execPath, [path.resolve("bin/cli.js"), "check", "--ci", "--json", "--file", path.join(output, "message.txt")], { cwd, encoding: "utf8" });
  assert.equal(bundled.status, 0, bundled.stderr);
  assert.equal(JSON.parse(bundled.stdout).data.mode, "ci");
});

test("the hook template retains LF line endings with Windows autocrlf checkout", t => {
  const cwd = repository(t);
  git(cwd, "config", "core.autocrlf", "true");
  write(cwd, ".gitattributes", fs.readFileSync(".gitattributes", "utf8"));
  write(cwd, "examples/hooks/commit-msg", fs.readFileSync("examples/hooks/commit-msg", "utf8"));
  git(cwd, "add", ".gitattributes", "examples/hooks/commit-msg");
  git(cwd, "checkout-index", "--force", "--", "examples/hooks/commit-msg");
  assert.doesNotMatch(fs.readFileSync(path.join(cwd, "examples/hooks/commit-msg"), "utf8"), /\r/);
});
