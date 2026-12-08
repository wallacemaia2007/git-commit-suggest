import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { diagnose } from "../skills/git-commit-suggest/scripts/doctor.mjs";
import { repository, temporary, write } from "./helpers/fixture.mjs";

const cli = path.resolve("bin/cli.js");
const checker = path.resolve("skills/git-commit-suggest/scripts/check-message.mjs");
const sourceSkill = path.resolve("skills/git-commit-suggest");
const run = (script, args, cwd, input) => spawnSync(process.execPath, [script, ...args], { cwd, input, encoding: "utf8" });

test("file and stdin validation provide clean JSON with explicit CI preferences", t => {
  const cwd = repository(t), artifacts = temporary(t);
  write(artifacts, "message.txt", "\uFEFFdocs: repair installation example\r\n");
  const file = path.join(artifacts, "message.txt");
  const result = run(checker, ["--file", file, "--json", "--ci", "--preset", "compact"], cwd);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
  const output = JSON.parse(result.stdout);
  assert.equal(output.ok, true);
  assert.equal(output.data.mode, "ci");
  assert.equal(output.data.configOrigins["detailCount.min"], "preset:compact");
  const missing = run(checker, ["--file", path.join(artifacts, "missing"), "--json", "--ci"], cwd);
  assert.equal(missing.status, 1);
  assert.equal(missing.stderr, "");
  assert.equal(JSON.parse(missing.stdout).diagnostics[0].code, "MESSAGE_INPUT");
  const invalid = run(checker, ["--json", "--ci"], cwd, "SENSITIVE_INPUT_NOT_TO_ECHO\n");
  assert.equal(invalid.status, 1);
  assert.doesNotMatch(invalid.stdout, /SENSITIVE_INPUT_NOT_TO_ECHO/);
});

test("warnings remain warnings while project restrictions remain mandatory in CI", t => {
  const cwd = repository(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ detailCount: { min: 0 }, policy: { allowedTypes: ["fix"] } }));
  write(cwd, ".commitlintrc.json", JSON.stringify({ rules: { "header-max-length": [1, "always", 15] } }));
  const warning = run(checker, ["--json", "--ci"], cwd, "fix: repair the timeout behavior\n");
  assert.equal(warning.status, 0, warning.stderr);
  assert.ok(JSON.parse(warning.stdout).diagnostics.some(item => item.severity === "warning"));
  const invalid = run(checker, ["--json", "--ci", "--preset", "compact"], cwd, "feat: add route\n");
  assert.equal(invalid.status, 1);
  assert.ok(JSON.parse(invalid.stdout).diagnostics.some(item => item.code === "MESSAGE_TYPE_POLICY"));
});

test("installation selection works from subdirectories and effective config is machine-readable", t => {
  const cwd = repository(t);
  const installed = path.join(cwd, ".agents", "skills", "git-commit-suggest");
  fs.cpSync(sourceSkill, installed, { recursive: true });
  // Avoid relying on a developer's ignored personal setup in a clean checkout.
  const setup = run(path.join(installed, "scripts", "configure.mjs"), ["--defaults"], cwd);
  assert.equal(setup.status, 0, setup.stderr);
  write(cwd, "src/nested/file", "text");
  const result = run(cli, ["config", "-a", "codex", "--effective", "--json"], path.join(cwd, "src", "nested"));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).ok, true);
  assert.equal(JSON.parse(result.stdout).data.config.language, "en");
  const diagnosed = run(cli, ["doctor", "-a", "codex", "--json"], path.join(cwd, "src"));
  assert.equal(diagnosed.status, 0, diagnosed.stderr);
  assert.equal(JSON.parse(diagnosed.stdout).data.installations[0].selected, true);
});

test("doctor identifies missing and divergent copies without changing files", t => {
  const cwd = repository(t), copies = temporary(t);
  assert.equal(diagnose({ cwd, scripts: [] }).ok, false);
  for (const name of ["first", "second"]) fs.cpSync(sourceSkill, path.join(copies, name), { recursive: true });
  const scripts = ["first", "second"].map(name => path.join(copies, name, "scripts", "configure.mjs"));
  for (const script of scripts) assert.equal(run(script, ["--defaults"], cwd).status, 0);
  fs.appendFileSync(path.join(copies, "second", "scripts", "check-message.mjs"), "\n// divergent copy\n");
  const result = diagnose({ cwd, scripts });
  assert.equal(result.ok, true);
  assert.ok(result.diagnostics.some(item => item.code === "INSTALLATION_COPIES_DIVERGE"));
  fs.unlinkSync(path.join(copies, "first", "scripts", "prepare-context.mjs"));
  assert.equal(diagnose({ cwd, scripts }).ok, false);
  assert.equal(fs.existsSync(path.join(copies, "first", "scripts", "prepare-context.mjs")), false);
});

test("command help and unknown options never start setup or installation", t => {
  const cwd = temporary(t);
  for (const command of ["config", "check", "context", "plan", "doctor"]) {
    const result = run(cli, [command, "--help"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Usage:/);
  }
  const invalid = run(cli, ["--hepl", "--json"], cwd);
  assert.equal(invalid.status, 1);
  assert.equal(JSON.parse(invalid.stdout).diagnostics[0].code, "CLI_ARGUMENT");
});
