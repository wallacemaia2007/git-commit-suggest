import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadDataset, exportCases, readWithin } from "../evals/real-world/dataset.mjs";
import { evaluateBenchmarkRun } from "../evals/runners/evaluate-run.mjs";
import { compareBenchmarkRuns } from "../evals/runners/compare-runs.mjs";
import { temporary, write } from "./helpers/fixture.mjs";

test("the real corpus has 80 unique pinned licensed cases, eight balanced categories and a reserved split", () => {
  const dataset = loadDataset();
  assert.equal(dataset.cases.length, 80);
  assert.equal(new Set(dataset.cases.map(c => c.repository.url + c.repository.revision)).size, 80);
  assert.deepEqual(Object.values(dataset.counts), Array(8).fill(10));
  assert.equal(dataset.cases.filter(c => c.split === "holdout").length, 16);
  assert.ok(dataset.cases.every(c => c.expectations.review.kind === "independent-agent"));
});

test("writer exports isolate expectations, original summaries and reserved labels", () => {
  const output = exportCases();
  assert.equal(output.cases.length, 80);
  for (const item of output.cases) assert.deepEqual(Object.keys(item).sort(), ["config", "diff", "id", "selection"]);
  assert.equal(exportCases({ split: "development" }).cases.length, 64);
  assert.equal(exportCases({ split: "holdout" }).cases.length, 16);
});

test("dataset reads reject traversal and symlink escapes", t => {
  const root = temporary(t), outside = temporary(t);
  write(outside, "data", "outside");
  assert.throws(() => readWithin(root, "../data"));
  fs.symlinkSync(outside, path.join(root, "escape"), process.platform === "win32" ? "junction" : "dir");
  assert.throws(() => readWithin(root, "escape/data"), /escapes/);
});

const fixtureRun = group => {
  const dataset = loadDataset();
  return { schemaVersion: 1, metadata: { group, trial: 1, model: "unit-test-fixture", settings: { fixture: true }, inputsSha256: dataset.inputsSha256, instructionsSha256: "a".repeat(64) }, responses: [] };
};

test("missing cases, duplicates and absent semantic reviews cannot pass benchmark gates", () => {
  const run = fixtureRun("C");
  const missing = evaluateBenchmarkRun(run);
  assert.equal(missing.counts.notExecuted, 80);
  assert.equal(missing.ok, false);
  const first = loadDataset().cases[0];
  const response = { id: first.id, message: `${first.expectations.allowedTypes[0]}: unit test fixture` };
  run.responses.push(response, response, { id: "unknown-case", message: "docs: fixture" });
  const duplicate = evaluateBenchmarkRun(run);
  assert.ok(duplicate.results[0].failures.includes("duplicate-response"));
  assert.equal(duplicate.counts.independentlyReviewed, 0);
  assert.deepEqual(duplicate.unknownResponses, ["unknown-case"]);
});

test("comparisons expose unknown model settings and reject unequal input evidence", () => {
  const runs = ["A", "B", "C"].map(fixtureRun);
  runs[0].metadata.model = "not exposed";
  assert.equal(compareBenchmarkRuns(runs).comparable, false);
  runs[1].metadata.inputsSha256 = "b".repeat(64);
  assert.throws(() => compareBenchmarkRuns(runs), /fingerprints/);
});
