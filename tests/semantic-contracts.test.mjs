import test from "node:test";
import assert from "node:assert/strict";
import { rubric, scoreReview } from "../evals/review.mjs";
import { evaluateRun } from "../evals/evaluate.mjs";

const review = () => ({ reviewer: { kind: "independent-agent", id: "fixture reviewer" }, dimensions: Object.fromEntries(Object.keys(rubric.dimensions).map(key => [key, 4])), findings: [] });

test("a perfect weighted score cannot override critical factual or selection findings", () => {
  assert.equal(Object.values(rubric.dimensions).reduce((sum, item) => sum + item.weight, 0), 100);
  for (const category of rubric.criticalCategories) {
    const input = review();
    input.findings.push({ severity: "critical", dimension: "fidelity", category, claim: "unsupported assertion", evidence: "selected lines do not contain the claimed behavior" });
    const result = scoreReview(input);
    assert.equal(result.score, 100);
    assert.equal(result.ok, false);
    assert.equal(result.critical, 1);
    input.findings[0].severity = "warning";
    assert.throws(() => scoreReview(input));
  }
});

test("review identity and complete scores are required; agent review is not human acceptance", () => {
  const input = review();
  input.humanDecision = "accepted";
  assert.equal(scoreReview(input).humanDecision, null);
  delete input.dimensions.fidelity;
  assert.throws(() => scoreReview(input));
});

test("existing timeout, untrusted-data and test-execution cases retain negative checks", () => {
  const response = (id, message, note) => ({ id, action: "suggest", messages: [message], note });
  const run = evaluateRun({ responses: [
    response("selected-only", "fix: set timeout to five seconds"),
    response("partial-staging", "fix: update timeout and cache"),
    response("duplicate-handler", "fix: prevent duplicate submission\n\n- All tests passed")
  ] });
  for (const id of ["selected-only", "partial-staging", "duplicate-handler"]) assert.equal(run.results.find(item => item.id === id).status, "failed");
});
