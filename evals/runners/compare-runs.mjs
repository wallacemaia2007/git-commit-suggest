import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { evaluateBenchmarkRun } from "./evaluate-run.mjs";
import { argsFor, readJSON, output, failure } from "./shared.mjs";

const known = value => value !== undefined && value !== null && value !== "" && !/not exposed|unknown|unspecified/i.test(typeof value === "string" ? value : JSON.stringify(value));
export function compareBenchmarkRuns(runs, options) {
  if (!Array.isArray(runs) || runs.length !== 3 || new Set(runs.map(r => r.metadata?.group)).size !== 3) throw new Error("Provide exactly groups A, B and C.");
  const reports = runs.map(run => evaluateBenchmarkRun(run, { ...options, reviews: options?.reviewsByGroup?.[run.metadata.group] }));
  const first = runs[0].metadata, issues = [];
  for (const field of ["model", "settings"]) {
    if (runs.some(r => !known(r.metadata[field]))) issues.push(`unreported-${field}`);
    else if (runs.some(r => JSON.stringify(r.metadata[field]) !== JSON.stringify(first[field]))) issues.push(`different-${field}`);
  }
  for (const field of ["inputsSha256", "trial"]) if (runs.some(r => r.metadata[field] !== first[field])) issues.push(`different-${field}`);
  const groups = Object.fromEntries(reports.map(r => [r.metadata.group, { counts: r.counts, ok: r.ok }]));
  const regressions = reports.find(r => r.metadata.group === "C").results.filter(r => r.status !== "passed" && reports.find(b => b.metadata.group === "B").results.find(b => b.id === r.id)?.status === "passed").map(r => r.id);
  const complete = reports.every(r => r.counts.notExecuted === 0 && r.unknownResponses.length === 0);
  return { schemaVersion: 1, ok: issues.length === 0 && complete, complete, comparable: issues.length === 0, candidateGate: reports.find(r => r.metadata.group === "C").ok && regressions.length === 0, comparabilityIssues: issues, groups, regressions, scope: "One matched trial; repeat before statistical claims. Human acceptance requires separate human decisions. Control failures are reported, not hidden or required to pass." };
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { values, positional } = argsFor(process.argv.slice(2), ["--root", "--split", "--out", "--reviews-A", "--reviews-B", "--reviews-C"]);
    if (positional.length !== 3) throw new Error("Usage: compare-runs A.json B.json C.json [--root dataset] [--split split] [--out report.json]");
    const reviewsByGroup = Object.fromEntries(["A", "B", "C"].map(group => [group, values[`--reviews-${group}`] ? readJSON(values[`--reviews-${group}`]) : undefined]));
    const report = compareBenchmarkRuns(positional.map(readJSON), { root: values["--root"], split: values["--split"], reviewsByGroup });
    output(report, values["--out"]);
    if (!report.ok) process.exitCode = 1;
  } catch (error) { failure(error); }
}
