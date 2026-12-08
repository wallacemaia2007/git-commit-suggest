import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { readConventions } from "../skills/git-commit-suggest/scripts/lib/conventions.mjs";
import { resolveConfig } from "../skills/git-commit-suggest/scripts/lib/effective-config.mjs";
import { lintMessage, validateMessage } from "../skills/git-commit-suggest/scripts/check-message.mjs";
import { getDefaultConfig } from "../skills/git-commit-suggest/scripts/options.mjs";
import { repository, write, git } from "./helpers/fixture.mjs";

test("declarative rules retain severity and unsupported settings are visible", t => {
  const cwd = repository(t);
  write(cwd, ".commitlintrc.json", JSON.stringify({ extends: ["external"], rules: {
    "type-enum": [2, "always", ["fix"]], "scope-enum": [2, "always", ["api"]], "header-max-length": [1, "always", 24], "scope-empty": [2, "never"], "subject-case": [2, "always", "lower-case"]
  } }));
  const conventions = readConventions(cwd);
  assert.equal(conventions.rules.length, 4);
  assert.equal(conventions.diagnostics.length, 2);
  const config = { ...getDefaultConfig(), detailCount: { min: 0, max: 0 }, conventionRules: conventions.rules };
  assert.equal(lintMessage("fix(api): repair timeout", config).valid, true);
  assert.equal(lintMessage("feat(web): add a very long description", config).valid, false);
  assert.equal(lintMessage("fix: repair timeout", config).valid, false);
  const warning = lintMessage("fix(api): repair connection timeout", config);
  assert.equal(warning.valid, true);
  assert.ok(warning.diagnostics.some(item => item.severity === "warning"));
});

test("project policy survives request overrides and is enforced by the validator", t => {
  const cwd = repository(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ policy: { allowedTypes: ["fix"], allowedScopes: ["api"], maxSubjectLength: 40 } }));
  const config = resolveConfig({ cwd, ci: true, preset: "compact", overrides: { maxSubjectLength: 100 } }).config;
  const result = lintMessage("feat(web): add a response that exceeds the mandatory project limit", config);
  assert.equal(result.valid, false);
  assert.deepEqual(result.diagnostics.map(item => item.code), ["MESSAGE_TYPE_POLICY", "MESSAGE_SCOPE_POLICY", "MESSAGE_LENGTH_POLICY"]);
  assert.equal(validateMessage("fix(api): repair timeout", config).valid, true);
});

test("executable configurations are not imported and custom parsers are not guessed", t => {
  const cwd = repository(t);
  write(cwd, "commitlint.config.cjs", "require('node:fs').writeFileSync('executed', 'bad'); module.exports = {};\n");
  write(cwd, ".commitlintrc.json", JSON.stringify({ parserPreset: "custom", rules: { "type-enum": [2, "always", ["fix"]] } }));
  const result = readConventions(cwd);
  assert.equal(result.rules.length, 0);
  assert.equal(fs.existsSync(path.join(cwd, "executed")), false);
  assert.ok(result.diagnostics.some(item => item.code === "CONVENTION_CONFIG_SKIPPED"));
  assert.ok(result.diagnostics.some(item => item.code === "CONVENTION_RULE_SKIPPED"));
});

test("history is opt-in, bounded and supplies aggregated hints instead of rules", t => {
  const cwd = repository(t);
  write(cwd, "file", "text");
  git(cwd, "add", ".");
  git(cwd, "-c", "user.name=Test", "-c", "user.email=test@example.test", "commit", "--no-gpg-sign", "-m", "feat(api): add route");
  assert.equal(readConventions(cwd).history, undefined);
  const result = readConventions(cwd, { history: true, historyLimit: 1 });
  assert.deepEqual(result.history, { sampled: 1, types: ["feat"], scopes: ["api"], role: "hint-only" });
  assert.equal(result.rules.length, 0);
  assert.throws(() => readConventions(cwd, { historyLimit: 51 }));
});
