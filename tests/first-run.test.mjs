import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { inspectSavedConfig } from "../skills/git-commit-suggest/scripts/saved-config.mjs";
import { resolveConfig } from "../skills/git-commit-suggest/scripts/lib/effective-config.mjs";
import { repository, temporary, write } from "./helpers/fixture.mjs";

test("first use is read-only, applies project policy and keeps CI legacy defaults", t => {
  const cwd = repository(t), personalDirectory = temporary(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ language: "de", policy: { allowedTypes: ["docs"] } }));
  const effective = resolveConfig({ cwd, personalDirectory, overrides: { language: "fr" } });
  assert.equal(effective.personalState, "absent");
  assert.equal(effective.config.language, "fr");
  assert.deepEqual(effective.config.detailCount, { min: 0, max: 4 });
  assert.deepEqual(effective.policy.allowedTypes, ["docs"]);
  assert.equal(effective.origins.language, "request");
  assert.deepEqual(resolveConfig({ cwd, ci: true, personalDirectory }).config.detailCount, { min: 2, max: 4 });
  assert.deepEqual(fs.readdirSync(personalDirectory), []);
});

test("partial legacy and incomplete preferences retain values without saving", t => {
  const directory = temporary(t);
  for (const setupCompleted of [true, false]) {
    write(directory, "config.json", JSON.stringify({ configVersion: 1, language: "es", setupCompleted }));
    const before = fs.readFileSync(path.join(directory, "config.json"));
    const state = inspectSavedConfig(directory);
    assert.equal(state.config.language, "es");
    assert.deepEqual(state.config.detailCount, { min: 2, max: 4 });
    assert.equal(state.state, setupCompleted ? "saved" : "incomplete");
    assert.deepEqual(fs.readFileSync(path.join(directory, "config.json")), before);
  }
});

test("invalid personal data is distinct from absence and never repaired by reading", t => {
  const directory = temporary(t);
  for (const text of ["{", "null", "[]", '{"configVersion":99}', '{"language":"invalid-private-value"}', '{"scope":[]}']) {
    write(directory, "config.json", text);
    assert.throws(() => inspectSavedConfig(directory), error => error.code.startsWith("CONFIG_") && !error.message.includes("invalid-private-value"));
    assert.equal(fs.readFileSync(path.join(directory, "config.json"), "utf8"), text);
  }
});

test("headless first context and first check use defaults without creating configuration", t => {
  const cwd = repository(t), artifact = temporary(t), skill = path.join(artifact, "skill");
  fs.cpSync(path.resolve("skills/git-commit-suggest"), skill, { recursive: true, filter: file => path.basename(file) !== "config.json" });
  write(cwd, "README.md", "New documentation\n");
  const run = (name, args = [], input) => spawnSync(process.execPath, [path.join(skill, "scripts", name + ".mjs"), ...args], {
    cwd, input, encoding: "utf8", windowsHide: true, env: { ...process.env, CI: "true", SSH_CONNECTION: "fixture" }
  });
  assert.equal(run("prepare-context").status, 0);
  assert.equal(run("check-message", [], "docs: add documentation").status, 0);
  assert.equal(run("doctor", ["--json"]).status, 0);
  assert.equal(fs.existsSync(path.join(skill, "config.json")), false);
});
