import test from "node:test";
import assert from "node:assert/strict";
import { computeMetrics } from "../evals/metrics.mjs";
import { renderMetrics } from "../evals/report.mjs";

const review = (kind, humanDecision) => ({ reviewer: { kind, id: "unit-test-fixture" }, dimensions: { fidelity: 4, classification: 4, selection: 4, clarity: 4, concision: 4, style: 4 }, findings: [], humanDecision });
const report = results => ({ schemaVersion: 1, metadata: {}, counts: { discovered: results.length, executed: results.filter(r => r.status !== "not-executed").length, notExecuted: results.filter(r => r.status === "not-executed").length, passed: results.filter(r => r.status === "passed").length, failed: results.filter(r => r.status === "failed").length }, results });
const result = (id, r) => ({ id, status: "passed", structuralValid: true, classificationValid: true, review: r });

test("acceptance and correction rates require actual human decisions", () => {
  const metrics = computeMetrics(report([result("a", review("human", "accepted")), result("b", review("human", "edited")), result("c", review("independent-agent", "accepted"))]));
  assert.equal(metrics.metrics.acceptanceWithoutEdit.rate, 0.5);
  assert.equal(metrics.metrics.humanCorrection.rate, 0.5);
  assert.equal(metrics.sample.humanDecided, 2);
  assert.equal(metrics.sample.independentlyReviewed, 3);
});

test("unexecuted and self-reviewed cases do not become independent or human success", () => {
  const metrics = computeMetrics(report([result("a", review("self", "accepted")), { id: "b", status: "not-executed" }]));
  assert.equal(metrics.sample.notExecuted, 1);
  assert.equal(metrics.sample.independentlyReviewed, 0);
  assert.equal(metrics.metrics.acceptanceWithoutEdit.rate, null);
  assert.equal(metrics.metrics.selectionFidelity.rate, null);
  assert.equal(metrics.targets.acceptanceWithoutEdit.met, null);
  assert.match(renderMetrics(metrics), /Not measured/);
});

test("negative findings remain in JSON and Markdown and inconsistent counts fail", () => {
  const bad = result("bad-case", review("independent-agent"));
  bad.status = "failed";
  bad.review.findings.push({ severity: "critical", dimension: "fidelity", category: "invented-fact", claim: "Invented test execution", evidence: "Only a test addition is supplied" });
  const input = report([bad, result("good", review("independent-agent"))]);
  const metrics = computeMetrics(input);
  assert.equal(metrics.metrics.criticalInventedFacts.rate, 0.5);
  assert.equal(metrics.negativeCases.length, 1);
  assert.match(renderMetrics(metrics), /bad-case/);
  input.counts.passed = 2;
  assert.throws(() => computeMetrics(input), /counts/);
});

test("empty samples are unmeasured rather than perfect", () => {
  const metrics = computeMetrics(report([]));
  assert.equal(metrics.metrics.structuralValidity.rate, null);
  assert.equal(metrics.meanReviewerScore, null);
  assert.equal(metrics.targets.structuralValidity.met, null);
});
