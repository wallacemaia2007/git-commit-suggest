import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { resolveConfig, writeProject, validateProject, suggestScope, parseAssignments, globRegex } from "../skills/git-commit-suggest/scripts/lib/effective-config.mjs";
import { repository, personal, temporary, write } from "./helpers/fixture.mjs";

test("configuration merges per property and reports provenance without persisting request overrides", t => {
  const cwd = repository(t);
  const personalDirectory = personal(t, { language: "es" });
  writeProject({ cwd, init: true, assignments: ["language=pt-BR", "scope.allow=false"] });
  const file = path.join(cwd, ".git-commit-suggest.json");
  const before = fs.readFileSync(file, "utf8");
  const result = resolveConfig({ cwd, personalDirectory, preset: "compact", overrides: parseAssignments(["language=fr"]) });
  assert.equal(result.config.language, "fr");
  assert.deepEqual(result.config.detailCount, { min: 0, max: 0 });
  assert.deepEqual(result.config.scope, { allow: false, autoDetect: true });
  assert.equal(result.origins.language, "request");
  assert.equal(result.origins["detailCount.min"], "preset:compact");
  assert.equal(result.origins["scope.allow"], "project");
  assert.equal(fs.readFileSync(file, "utf8"), before);
  assert.throws(() => resolveConfig({ cwd, personalDirectory, preset: "typo" }), /Perfil desconhecido/);
});

test("project configuration resolves from subdirectories and CI ignores personal preferences", t => {
  const cwd = repository(t);
  write(cwd, "src/file", "source");
  writeProject({ cwd, init: true, assignments: ["language=de"] });
  const result = resolveConfig({ cwd: path.join(cwd, "src"), ci: true, personalDirectory: temporary(t) });
  assert.equal(result.mode, "ci");
  assert.equal(result.config.language, "de");
  assert.equal(result.origins.maxSubjectLength, "defaults");
  assert.throws(() => resolveConfig({ cwd, personalDirectory: temporary(t) }), /configuração ainda não/);
});

test("scope mappings respect declaration order, ambiguity, policy and disabled detection", t => {
  const cwd = repository(t);
  write(cwd, ".git-commit-suggest.json", JSON.stringify({ policy: { allowedScopes: ["api", "web"] }, scopeMappings: [
    { pattern: "apps/api/**", scope: "api" }, { pattern: "apps/web/**", scope: "web" }, { pattern: "apps/**", scope: "web" }
  ] }));
  const effective = resolveConfig({ cwd, ci: true });
  assert.equal(suggestScope(["apps/api/a.js", "apps/api/b.js"], effective), "api");
  assert.equal(suggestScope(["apps/api/a.js", "apps/web/b.js"], effective), null);
  assert.equal(suggestScope(["README.md"], effective), null);
  assert.ok(effective.diagnostics.some(item => item.code === "SCOPE_MAPPING_OVERLAP"));
  effective.config.scope.autoDetect = false;
  assert.equal(suggestScope(["apps/api/a.js"], effective), null);
  assert.equal(globRegex("src/**/*.js").test("src/file.js"), true);
});

test("invalid project data and assignments are rejected without clobbering configuration", t => {
  const cwd = repository(t);
  writeProject({ cwd, init: true });
  const file = path.join(cwd, ".git-commit-suggest.json");
  const before = fs.readFileSync(file, "utf8");
  for (const input of [null, [], { typo: true }, { configVersion: 99 }, { scope: [] }, { scope: { typo: true } }, { policy: { allowedTypes: ["Feat"] } }, { policy: { typo: true } }, { detailCount: { min: 9, max: 1 } }, { scopeMappings: [{ pattern: "../x", scope: "x" }] }]) assert.throws(() => validateProject(input));
  assert.throws(() => parseAssignments(["__proto__.polluted=true"]));
  assert.equal({}.polluted, undefined);
  assert.throws(() => writeProject({ cwd, assignments: ["language=xx"] }));
  assert.equal(fs.readFileSync(file, "utf8"), before);
  assert.throws(() => writeProject({ cwd, init: true }), /já existe/);
});
