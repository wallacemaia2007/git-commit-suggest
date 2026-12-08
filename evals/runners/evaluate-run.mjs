import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { loadDataset, benchmarkConfig } from "../real-world/dataset.mjs";
import { lintMessage } from "../../skills/git-commit-suggest/scripts/lib/message.mjs";
import { scoreReview } from "../review.mjs";
import { argsFor, readJSON, output, failure } from "./shared.mjs";

export function evaluateBenchmarkRun(run, options = {}) {
  const dataset = loadDataset(options);
  if (run?.schemaVersion !== 1 || !Array.isArray(run.responses) || !["A", "B", "C"].includes(run.metadata?.group) || !Number.isInteger(run.metadata?.trial) || run.metadata.trial < 1 || run.metadata.inputsSha256 !== dataset.inputsSha256 || !/^[a-f0-9]{64}$/.test(run.metadata.instructionsSha256 ?? "")) throw new Error("Run requires a group, trial and matching input/instruction fingerprints.");
  if (run.responses.some(r => !r || typeof r.id !== "string")) throw new Error("Every response requires a case ID.");
  const separateReviews = options.reviews?.reviews ?? [];
  if (!Array.isArray(separateReviews) || separateReviews.some(r => !r || typeof r.id !== "string") || new Set(separateReviews.map(r => r.id)).size !== separateReviews.length || separateReviews.some(r => !dataset.cases.some(c => c.id === r.id))) throw new Error("Invalid or duplicate review assignment.");
  const unknownResponses = run.responses.filter(r => !dataset.cases.some(c => c.id === r.id)).map(r => r.id);
  const results = dataset.cases.map(c => {
    const matches = run.responses.filter(r => r.id === c.id);
    if (!matches.length) return { id: c.id, category: c.category, split: c.split, status: "not-executed" };
    const response = matches[0], failures = [];
    if (matches.length !== 1) failures.push("duplicate-response");
    const structural = typeof response.message === "string" ? lintMessage(response.message, benchmarkConfig) : { valid: false };
    if (!structural.valid) failures.push("structure");
    const type = typeof response.message === "string" ? response.message.match(/^([a-z][a-z0-9-]*)(?:\(|!?:)/)?.[1] : null;
    const classificationValid = c.expectations.allowedTypes.includes(type);
    if (!classificationValid) failures.push("classification");
    // Literal case-specific prohibited claims are objective checks, not a general semantic judge.
    if (typeof response.message === "string" && c.expectations.forbiddenClaims.some(claim => response.message.toLowerCase().includes(claim.toLowerCase()))) failures.push("prohibited-literal-claim");
    let review = null;
    const suppliedReview = separateReviews.find(r => r.id === c.id)?.review ?? response.review;
    if (suppliedReview) {
      review = { ...scoreReview(suppliedReview), dimensions: suppliedReview.dimensions, findings: suppliedReview.findings };
      if (!review.ok) failures.push("review-blocked");
    }
    const independentlyReviewed = review !== null && review.reviewer.kind !== "self";
    return { id: c.id, category: c.category, split: c.split, status: failures.length ? "failed" : "passed", failures, structuralValid: structural.valid, classificationValid, independentlyReviewed, review };
  });
  const counts = { discovered: results.length, executed: results.filter(r => r.status !== "not-executed").length, passed: results.filter(r => r.status === "passed").length, failed: results.filter(r => r.status === "failed").length, notExecuted: results.filter(r => r.status === "not-executed").length, independentlyReviewed: results.filter(r => r.independentlyReviewed).length };
  const checksOk = counts.failed === 0 && counts.notExecuted === 0 && unknownResponses.length === 0;
  return { schemaVersion: 1, dataset: { version: dataset.manifest.version, inputsSha256: dataset.inputsSha256, split: dataset.split }, metadata: run.metadata, counts, unknownResponses, checksOk, ok: checksOk && counts.independentlyReviewed === counts.discovered, results, scope: "Objective properties plus explicitly supplied reviewer judgments; no automatic semantic certification or human acceptance" };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { values, positional } = argsFor(process.argv.slice(2), ["--root", "--split", "--out", "--reviews"]);
    if (positional.length !== 1) throw new Error("Usage: evaluate-run run.json [--root dataset] [--split all|development|holdout] [--out report.json]");
    const report = evaluateBenchmarkRun(readJSON(positional[0]), { root: values["--root"], split: values["--split"], reviews: values["--reviews"] ? readJSON(values["--reviews"]) : undefined });
    output(report, values["--out"]);
    if (!report.ok) process.exitCode = 1;
  } catch (error) { failure(error); }
}
