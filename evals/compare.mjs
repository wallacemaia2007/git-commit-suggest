import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { evaluateRun } from "./evaluate.mjs";

export function compareRuns(baseline, candidate) {
  const before = evaluateRun(baseline), after = evaluateRun(candidate);
  const regressions = after.results.filter(item => item.status !== "passed" && before.results.find(previous => previous.id === item.id)?.status === "passed").map(item => item.id);
  return { schemaVersion: 1, ok: before.complete && after.ok && regressions.length === 0, baseline: before.counts, candidate: after.counts, regressions, scope: "deterministic property checks; manual semantic review required" };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const files = process.argv.slice(2);
    if (files.length !== 2) throw new Error("Usage: node evals/compare.mjs baseline.json candidate.json");
    const result = compareRuns(...files.map(file => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""))));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ok) process.exitCode = 1;
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
