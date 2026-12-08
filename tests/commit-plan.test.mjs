import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { collectContext } from "../skills/git-commit-suggest/scripts/prepare-context.mjs";
import { validatePlan } from "../skills/git-commit-suggest/scripts/lib/commit-plan.mjs";
import { getDefaultConfig } from "../skills/git-commit-suggest/scripts/options.mjs";
import { repository, write, git, temporary } from "./helpers/fixture.mjs";

const config = { ...getDefaultConfig(), detailCount: { min: 0, max: 3 } };
const group = (id, units) => ({ id, objective: "Update selected behavior", rationale: "Related change", message: "fix: update selected behavior", units });
function planFor(context) {
  return { schemaVersion: 1, snapshotId: context.snapshotId, selection: { source: context.source, paths: context.paths }, groups: [group("first", context.changes.flatMap(change => change.units.map(unit => unit.id)))], excluded: [] };
}

test("different hunks of one file can be assigned to independent groups", t => {
  const cwd = repository(t);
  const lines = Array.from({ length: 100 }, (_, index) => `line ${index}`);
  write(cwd, "file.js", lines.join("\n"));
  git(cwd, "add", ".");
  git(cwd, "-c", "user.name=Test", "-c", "user.email=test@example.test", "commit", "--no-gpg-sign", "-m", "initial");
  lines[1] = "first change"; lines[98] = "second change";
  write(cwd, "file.js", lines.join("\n"));
  const context = collectContext({ cwd });
  assert.equal(context.changes[0].units.length, 2);
  const plan = planFor(context);
  plan.groups = context.changes[0].units.map((unit, index) => group(`group-${index}`, [unit.id]));
  const result = validatePlan(plan, context, config);
  assert.equal(result.ok, true);
  assert.equal(result.data.coverage.assigned, 2);
  assert.deepEqual(result.data.groups.map(item => item.paths), [["file.js"], ["file.js"]]);
});

test("duplicates, omissions, unknown units and cyclic dependencies fail explicitly", t => {
  const cwd = repository(t);
  write(cwd, "one.js", "one"); write(cwd, "two.js", "two");
  const context = collectContext({ cwd });
  const plan = planFor(context);
  plan.groups = [group("one", [context.changes[0].units[0].id]), group("two", [context.changes[0].units[0].id, "unknown"])];
  plan.groups[0].dependsOn = ["two"]; plan.groups[1].dependsOn = ["one"];
  const result = validatePlan(plan, context, config);
  for (const code of ["PLAN_DUPLICATE_UNIT", "PLAN_UNASSIGNED", "PLAN_UNKNOWN_UNIT", "PLAN_DEPENDENCY_CYCLE"]) assert.ok(result.diagnostics.some(item => item.code === code), code);
  assert.equal(result.ok, false);
  plan.groups[0].units = "invalid";
  assert.equal(validatePlan(plan, context, config).ok, false);
});

test("snapshots detect changes beyond preview limits and cannot validate stale plans", t => {
  const cwd = repository(t);
  write(cwd, "large.js", "a".repeat(3000));
  const first = collectContext({ cwd, maxChars: 1000 });
  const plan = planFor(first);
  assert.equal(validatePlan(plan, first, config).ok, false);
  write(cwd, "large.js", "a".repeat(2999) + "b");
  const second = collectContext({ cwd, maxChars: 1000 });
  assert.equal(first.changes[0].content, second.changes[0].content);
  assert.notEqual(first.snapshotId, second.snapshotId);
  assert.ok(validatePlan(plan, second, config).diagnostics.some(item => item.code === "PLAN_STALE"));
});

test("unread content requires exclusion with a reason and remains visibly partial", t => {
  const cwd = repository(t);
  write(cwd, ".env", "TOKEN=fixture-value");
  const context = collectContext({ cwd });
  const plan = planFor(context);
  assert.equal(validatePlan(plan, context, config).ok, false);
  plan.excluded = [{ unit: plan.groups[0].units[0], reason: "Sensitive configuration excluded" }];
  plan.groups = [];
  const result = validatePlan(plan, context, config);
  assert.equal(result.ok, true);
  assert.equal(result.data.coverage.partial, true);
  assert.equal(result.data.coverage.unassigned, 0);
});

test("plan CLI rechecks the live selection in CI mode and returns machine-readable errors", t => {
  const cwd = repository(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ detailCount: { min: 0 } }));
  write(cwd, "src/file.js", "new source");
  const context = collectContext({ cwd, paths: ["src"] });
  const plan = planFor(context);
  const output = temporary(t);
  write(output, "plan.json", JSON.stringify(plan));
  const script = path.resolve("skills/git-commit-suggest/scripts/check-plan.mjs");
  const args = [script, "check", "--ci", "--json", "--file", path.join(output, "plan.json")];
  let result = spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).ok, true);
  write(cwd, "src/file.js", "different source");
  result = spawnSync(process.execPath, args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.equal(JSON.parse(result.stdout).diagnostics[0].code, "PLAN_STALE");
  assert.equal(result.stderr, "");
});
