import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { getDefaultConfig } from "../skills/git-commit-suggest/scripts/options.mjs";
import { serializeMessage } from "../skills/git-commit-suggest/scripts/lib/output-format.mjs";
import { resolveConfig } from "../skills/git-commit-suggest/scripts/lib/effective-config.mjs";
import { repository, temporary } from "./helpers/fixture.mjs";

test("presentation modes reuse presets while preserving execution mode and request precedence", t => {
  const cwd = repository(t), personalDirectory = temporary(t);
  for (const [presentationMode, detailCount] of [["compact", { min: 0, max: 0 }], ["standard", { min: 0, max: 4 }], ["detailed", { min: 2, max: 4 }]]) {
    const result = resolveConfig({ cwd, personalDirectory, presentationMode });
    assert.deepEqual(result.config.detailCount, detailCount);
    assert.equal(result.mode, "interactive");
    assert.equal(result.presentationMode, presentationMode);
  }
  assert.throws(() => resolveConfig({ cwd, personalDirectory, presentationMode: "unknown" }));
  assert.throws(() => resolveConfig({ cwd, personalDirectory, presentationMode: "compact", preset: "compact" }));
});

test("serialization preserves breaking footers and continuation lines with either separator", () => {
  for (const bodySeparator of ["blank", "dash"]) {
    const config = { ...getDefaultConfig(), bodySeparator, detailCount: { min: 0, max: 0 } };
    const message = "feat(api)!: replace response field" + (bodySeparator === "dash" ? "\n\n-\n" : "\n\n") + "BREAKING CHANGE: read userId instead of id\nMigrate every client.\n\nRefs: #42";
    const data = serializeMessage(message, config, "json");
    assert.equal(data.subject.breaking, true);
    assert.deepEqual(data.details, []);
    assert.equal(data.footers.join("\n"), "BREAKING CHANGE: read userId instead of id\nMigrate every client.\n\nRefs: #42");
    assert.equal(serializeMessage(data.message, config), message);
  }
  assert.throws(() => serializeMessage("invalid", getDefaultConfig(), "json"));
  assert.equal(serializeMessage("\uFEFFdocs: clarify setup\r\n"), "docs: clarify setup");
});

test("serialization blocks recognizable credential markers without echoing them", t => {
  const credential = "ghp_" + "x".repeat(36);
  const message = `chore: rotate ${credential}`;
  assert.throws(() => serializeMessage(message), error => !error.message.includes(credential) && /suspected credential/.test(error.message));
  const cwd = repository(t), script = path.resolve("skills/git-commit-suggest/scripts/check-message.mjs");
  const result = spawnSync(process.execPath, [script, "--ci", "--mode", "compact", "--format", "json"], { cwd, input: message, encoding: "utf8" });
  assert.equal(result.status, 1);
  assert.equal((result.stdout + result.stderr).includes(credential), false);
  assert.equal(JSON.parse(result.stdout).data, null);
});

test("structured CLI messages are additive and only emitted after successful validation", t => {
  const cwd = repository(t), script = path.resolve("skills/git-commit-suggest/scripts/check-message.mjs");
  const run = input => spawnSync(process.execPath, [script, "--ci", "--mode", "compact", "--format", "json"], { cwd, input, encoding: "utf8" });
  const valid = run("docs: clarify setup");
  assert.equal(valid.status, 0, valid.stderr);
  assert.equal(JSON.parse(valid.stdout).data.message.subject.type, "docs");
  const invalid = run("not a commit");
  assert.equal(invalid.status, 1);
  assert.equal(JSON.parse(invalid.stdout).data.message, undefined);
});
