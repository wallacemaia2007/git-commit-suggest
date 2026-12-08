import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { diagnostic, report } from "../skills/git-commit-suggest/scripts/lib/diagnostics.mjs";
import { resolveConfig } from "../skills/git-commit-suggest/scripts/lib/effective-config.mjs";
import { cases } from "../evals/cases.mjs";
import { evaluateRun } from "../evals/evaluate.mjs";
import { compareRuns } from "../evals/compare.mjs";
import { repository, personal, temporary, write, git } from "./helpers/fixture.mjs";

test("reports distinguish warnings from failures without losing locations", () => {
  const warning = diagnostic("CONFIG_PARTIAL", "Unsupported rule", { severity: "warning", path: "config.json", field: "rules" });
  assert.equal(report({}, [warning]).ok, true);
  const failure = report(null, [diagnostic("MESSAGE_SUBJECT", "Missing subject", { line: 1 })]);
  assert.equal(failure.ok, false);
  assert.equal(failure.schemaVersion, 1);
  assert.equal(failure.diagnostics[0].line, 1);
});

test("unknown commands fail before installation or setup", () => {
  const result = spawnSync(process.execPath, ["bin/cli.js", "contex"], { encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Comando desconhecido/);
  assert.equal(result.stdout, "");
});

test("completed v1 personal configurations preserve all six languages and saved preferences", t => {
  const cwd = repository(t);
  for (const language of ["en", "pt-BR", "es", "fr", "it", "de"]) {
    const saved = {
      language, maxSubjectLength: 88, detailCount: { min: 3, max: 5 },
      bodySeparator: "dash", scope: { allow: false, autoDetect: false }, imperativeMood: false
    };
    const personalDirectory = personal(t, saved);
    const file = path.join(personalDirectory, "config.json");
    const before = fs.readFileSync(file);
    const effective = resolveConfig({ cwd, personalDirectory });
    assert.equal(effective.config.configVersion, 1);
    for (const [key, value] of Object.entries(saved)) assert.deepEqual(effective.config[key], value, `${language}: ${key}`);
    assert.ok(Object.values(effective.origins).every(origin => origin === "personal"));
    assert.deepEqual(fs.readFileSync(file), before);
    assert.equal(fs.existsSync(path.join(cwd, ".git-commit-suggest.json")), false);
  }
});

test("context and plan commands preserve literal partially staged selections and reject stale snapshots", t => {
  const cwd = repository(t), artifacts = temporary(t);
  const skill = path.join(artifacts, "skill");
  fs.cpSync(path.resolve("skills/git-commit-suggest"), skill, {
    recursive: true, filter: source => path.basename(source) !== "config.json"
  });
  const run = (name, args = [], input) => spawnSync(process.execPath, [path.join(skill, "scripts", `${name}.mjs`), ...args], {
    cwd, input, encoding: "utf8", windowsHide: true
  });
  const setup = run("configure", ["--defaults"]);
  assert.equal(setup.status, 0, setup.stderr);
  const file = "src/[client].js";
  const lines = Array.from({ length: 100 }, (_, index) => `line ${index}`);
  write(cwd, file, lines.join("\n"));
  git(cwd, "add", "--", file);
  git(cwd, "-c", "user.name=Contract Test", "-c", "user.email=contract@example.test", "commit", "--no-gpg-sign", "-m", "fixture");
  lines[1] = "selected index change";
  write(cwd, file, lines.join("\n"));
  git(cwd, "add", "--", file);
  lines[98] = "selected worktree change";
  write(cwd, file, lines.join("\n"));
  write(cwd, "outside.js", "outside selection\n");
  const state = () => [git(cwd, "rev-parse", "HEAD"), git(cwd, "diff", "--cached"), git(cwd, "diff"), git(cwd, "status", "--porcelain=v1")];
  const before = state();
  const collected = run("prepare-context", ["--source", "all", "--", file]);
  assert.equal(collected.status, 0, collected.stderr);
  assert.equal(collected.stderr, "");
  const context = JSON.parse(collected.stdout);
  assert.equal(context.schemaVersion, 1);
  assert.equal(context.source, "all");
  assert.deepEqual(context.paths, [file]);
  assert.deepEqual(context.counts, { staged: 1, unstaged: 1, untracked: 0 });
  assert.deepEqual(context.changes.map(change => [change.path, change.source]), [[file, "staged"], [file, "unstaged"]]);
  assert.match(context.changes[0].patch, /selected index change/);
  assert.doesNotMatch(context.changes[0].patch, /selected worktree change/);
  assert.match(context.snapshotId, /^[a-f0-9]{64}$/);
  assert.ok(context.changes.every(change => change.units.length > 0));
  const plan = {
    schemaVersion: 1, snapshotId: context.snapshotId, selection: { source: context.source, paths: context.paths },
    groups: [{ id: "selected", objective: "Update selected lines", rationale: "One requested selection",
      message: "test: update selected fixture lines\n\n- Include the index change\n- Include the working tree change",
      units: context.changes.flatMap(change => change.units.map(unit => unit.id)) }], excluded: []
  };
  const planFile = path.join(artifacts, "plan.json");
  fs.writeFileSync(planFile, JSON.stringify(plan));
  const checked = run("check-plan", ["check", "--file", planFile, "--json"]);
  assert.equal(checked.status, 0, checked.stderr);
  assert.equal(JSON.parse(checked.stdout).ok, true);
  assert.deepEqual(state(), before);
  lines[98] = "changed after plan creation";
  write(cwd, file, lines.join("\n"));
  const stale = run("check-plan", ["check", "--file", planFile, "--json"]);
  assert.equal(stale.status, 1);
  assert.equal(JSON.parse(stale.stdout).diagnostics[0].code, "PLAN_STALE");
  assert.equal(stale.stderr, "");
});

test("JSON checks preserve their envelope and mandatory project rules under request overrides", t => {
  const cwd = repository(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ policy: { allowedTypes: ["fix"], allowedScopes: ["api"], maxSubjectLength: 40 } }));
  const file = path.join(cwd, ".git-commit-suggest.json");
  const before = fs.readFileSync(file);
  const result = spawnSync(process.execPath, [path.resolve("bin/cli.js"), "check", "--ci", "--json", "--preset", "compact", "--set", "maxSubjectLength=100"], {
    cwd, input: "feat(web): add a description beyond the mandatory project limit", encoding: "utf8", windowsHide: true
  });
  assert.equal(result.status, 1);
  assert.equal(result.stderr, "");
  const output = JSON.parse(result.stdout);
  assert.deepEqual(Object.keys(output).sort(), ["data", "diagnostics", "ok", "schemaVersion"]);
  assert.equal(output.schemaVersion, 1);
  assert.equal(output.ok, false);
  assert.equal(output.data.mode, "ci");
  assert.deepEqual(output.diagnostics.map(item => item.code), ["MESSAGE_TYPE_POLICY", "MESSAGE_SCOPE_POLICY", "MESSAGE_LENGTH_POLICY"]);
  assert.ok(output.diagnostics.every(item => item.severity === "error" && item.line === 1));
  assert.deepEqual(fs.readFileSync(file), before);
});

test("the original 24-case corpus and archived positive and negative results remain reproducible", () => {
  assert.equal(cases.length, 24);
  // Pin the public fixture directly; internal machine reports are not test dependencies.
  assert.equal(crypto.createHash("sha256").update(JSON.stringify(cases)).digest("hex"), "ba714cca8963b0e34327922925725ad0baae2f4c5e73b16830ece2af5fa1c95c");
  assert.deepEqual([...new Set(cases.map(item => item.config.language))].sort(), ["de", "en", "es", "fr", "it", "pt-BR"]);
  const read = name => JSON.parse(fs.readFileSync(`evals/results/${name}.json`, "utf8"));
  const compared = compareRuns(read("baseline"), read("candidate"));
  assert.equal(compared.ok, true);
  assert.deepEqual(compared.regressions, []);
  assert.equal(compared.baseline.passed, 24);
  assert.equal(compared.candidate.passed, 24);
  const initial = evaluateRun(read("candidate-initial"));
  assert.equal(initial.counts.passed, 22);
  assert.deepEqual(initial.results.filter(item => item.status === "failed").map(item => item.id), ["selected-only", "partial-staging"]);
});
