import fs from "node:fs";

export const rubric = JSON.parse(fs.readFileSync(new URL("./rubrics/semantic-rubric.json", import.meta.url), "utf8"));

export function scoreReview(review) {
  if (!review || !["human", "independent-agent", "self"].includes(review.reviewer?.kind) || typeof review.reviewer?.id !== "string" || !review.reviewer.id.trim()) throw new Error("Review requires an identified reviewer and review kind.");
  if (review.reviewer.kind === "human" && review.humanDecision !== undefined && review.humanDecision !== null && !["accepted", "edited", "rejected"].includes(review.humanDecision)) throw new Error("Human decision must be accepted, edited or rejected.");
  const dimensions = Object.keys(rubric.dimensions);
  if (!review.dimensions || Object.keys(review.dimensions).some(key => !dimensions.includes(key)) || dimensions.some(key => !Number.isFinite(review.dimensions[key]) || review.dimensions[key] < 0 || review.dimensions[key] > 4)) throw new Error("Every rubric dimension requires a score from 0 to 4.");
  if (!Array.isArray(review.findings) || review.findings.some(f => !rubric.severities.includes(f.severity) || !dimensions.includes(f.dimension) || typeof f.claim !== "string" || !f.claim.trim() || typeof f.evidence !== "string" || !f.evidence.trim() || (rubric.criticalCategories.includes(f.category) && f.severity !== "critical"))) throw new Error("Findings require severity, dimension, claim and concrete evidence; critical categories cannot be downgraded.");
  const blocking = review.findings.filter(f => rubric.blockingSeverities.includes(f.severity));
  return {
    score: dimensions.reduce((sum, key) => sum + review.dimensions[key] / 4 * rubric.dimensions[key].weight, 0),
    ok: blocking.length === 0, critical: review.findings.filter(f => f.severity === "critical").length,
    blocking: blocking.length, reviewer: review.reviewer,
    humanDecision: review.reviewer.kind === "human" ? review.humanDecision ?? null : null
  };
}
