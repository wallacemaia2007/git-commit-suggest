import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { diagnostic, report } from "../skills/git-commit-suggest/scripts/lib/diagnostics.mjs";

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
