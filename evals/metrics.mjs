import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { scoreReview } from "./review.mjs";
import { argsFor, readJSON, output, failure } from "./runners/shared.mjs";

const ratio = (numerator, denominator, source) => ({ numerator, denominator, rate: denominator ? numerator / denominator : null, source });
export function computeMetrics(report) {
  if (report?.schemaVersion !== 1 || !Array.isArray(report.results) || report.counts?.discovered !== report.results.length || new Set(report.results.map(r => r.id)).size !== report.results.length || report.results.some(r => !r || typeof r.id !== "string" || !["passed", "failed", "not-executed"].includes(r.status))) throw new Error("Metrics require a complete, identified evaluation report.");
  const executed = report.results.filter(r => r.status !== "not-executed");
  if (executed.some(r => typeof r.structuralValid !== "boolean" || typeof r.classificationValid !== "boolean")) throw new Error("Executed cases require objective structural and classification results.");
  if (report.counts.executed !== executed.length || report.counts.notExecuted !== report.results.length - executed.length || report.counts.passed !== executed.filter(r => r.status === "passed").length || report.counts.failed !== executed.filter(r => r.status === "failed").length) throw new Error("Evaluation counts do not match the underlying cases.");
  const reviewed = executed.filter(r => r.review && r.review.reviewer?.kind !== "self").map(r => ({ result: r, review: scoreReview(r.review) }));
  const humans = reviewed.filter(r => r.review.reviewer.kind === "human");
  const decisions = humans.filter(r => r.review.humanDecision !== null && r.review.humanDecision !== undefined);
  const accepted = decisions.filter(r => r.review.humanDecision === "accepted").length;
  const edited = decisions.filter(r => r.review.humanDecision === "edited").length;
  const critical = reviewed.filter(r => r.review.critical > 0);
  const invented = reviewed.filter(r => r.result.review.findings.some(f => f.severity === "critical" && f.category === "invented-fact"));
  const selected = reviewed.filter(r => r.result.review.dimensions.selection === 4 && !r.result.review.findings.some(f => f.category === "outside-selection"));
  const metrics = {
    acceptanceWithoutEdit: ratio(accepted, decisions.length, "human-decision"),
    humanCorrection: ratio(edited, decisions.length, "human-decision"),
    structuralValidity: ratio(executed.filter(r => r.structuralValid).length, executed.length, "deterministic-check"),
    classificationAccuracy: ratio(executed.filter(r => r.classificationValid).length, executed.length, "independently-curated-allowed-types"),
    criticalInventedFacts: ratio(invented.length, reviewed.length, "independent-review"),
    criticalFindings: ratio(critical.length, reviewed.length, "independent-review"),
    selectionFidelity: ratio(selected.length, reviewed.length, "independent-review"),
    independentReviewPass: ratio(reviewed.filter(r => r.review.ok).length, reviewed.length, "independent-review")
  };
  const goals = { acceptanceWithoutEdit: [0.9, "minimum"], humanCorrection: [0.1, "maximum"], structuralValidity: [1, "minimum"], classificationAccuracy: [0.95, "minimum"], criticalInventedFacts: [0, "maximum"], selectionFidelity: [1, "minimum"] };
  return {
    schemaVersion: 1, metadata: report.metadata ?? {},
    sample: { planned: report.results.length, executed: executed.length, notExecuted: report.results.length - executed.length, failed: executed.filter(r => r.status === "failed").length, independentlyReviewed: reviewed.length, humanReviewed: humans.length, humanDecided: decisions.length, humanReviewsWithoutDecision: humans.length - decisions.length, acceptedWithoutEdit: accepted, edited, rejected: decisions.filter(r => r.review.humanDecision === "rejected").length },
    metrics, meanReviewerScore: reviewed.length ? reviewed.reduce((sum, r) => sum + r.review.score, 0) / reviewed.length : null,
    targets: Object.fromEntries(Object.entries(goals).map(([key, [target, direction]]) => [key, { target, direction, measured: metrics[key].rate !== null, met: metrics[key].rate === null ? null : direction === "minimum" ? metrics[key].rate >= target : metrics[key].rate <= target }])),
    negativeCases: executed.filter(r => r.status === "failed" || r.review?.findings?.some(f => f.severity === "critical" || f.severity === "error")).map(r => ({ id: r.id, failures: r.failures ?? [], findings: (r.review?.findings ?? []).filter(f => ["critical", "error"].includes(f.severity)) })),
    limitations: ["Independent-agent judgments are not human acceptance", "Classification checks depend on curated plausible types", "Unexecuted and unreviewed cases remain visible and cannot establish success", "Model/settings and repeated trials must be assessed separately for comparability"]
  };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { values, positional } = argsFor(process.argv.slice(2), ["--out"]);
    if (positional.length !== 1) throw new Error("Usage: metrics evaluated-report.json [--out metrics.json]");
    output(computeMetrics(readJSON(positional[0])), values["--out"]);
  } catch (error) { failure(error); }
}
