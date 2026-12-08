import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

test("local planning, run outputs and personal preferences stay outside the public candidate", () => {
  const privatePaths = [".local/probe.json", "docs/v1.4/probe.md", "docs/validation/probe.json", "evals/results/v1.4/probe.json", "assets/demo-execution.json", "skills/git-commit-suggest/config.json", "candidate.tgz"];
  const ignored = execFileSync("git", ["check-ignore", "--no-index", "-z", "--stdin"], { input: privatePaths.join("\0") + "\0", encoding: "utf8" }).split("\0").filter(Boolean);
  assert.deepEqual(ignored, privatePaths);
  const candidates = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { encoding: "utf8" }).split("\0").filter(file => file && fs.existsSync(file));
  assert.deepEqual(candidates.filter(file => /^(?:\.local\/|docs\/(?:v1\.4|validation)\/|evals\/results\/v1\.4\/)|^assets\/demo-execution\.json$/.test(file)), []);
});

test("public evaluation checks have no dependency on local experiment reports", () => {
  const workflow = fs.readFileSync(".github/workflows/benchmark-check.yml", "utf8");
  assert.doesNotMatch(workflow, /evals\/results\/v1\.4\/|\.local\//);
  const summary = JSON.parse(fs.readFileSync("evals/results/v1.4-summary.json", "utf8"));
  assert.equal(summary.schemaVersion, 1);
  assert.equal(summary.controlledComparison.comparable, false);
  assert.equal(summary.humanDecisions, 0);
  assert.equal(summary.groups.A.criticalFindings, 2);
  assert.equal(summary.groups.C.generated, 80);
});
