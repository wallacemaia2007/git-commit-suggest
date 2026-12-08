import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { computeMetrics } from "./metrics.mjs";
import { argsFor, readJSON, failure } from "./runners/shared.mjs";

const escape = value => String(value).replaceAll("|", "\\|").replace(/[\r\n]+/g, " ");
const percent = value => value === null ? "Not measured" : (value * 100).toFixed(2) + "%";
export function renderMetrics(metrics) {
  const lines = ["# Local benchmark metrics", "", `Group: ${escape(metrics.metadata.group ?? "unspecified")}; trial: ${escape(metrics.metadata.trial ?? "unspecified")}.`, "", `Planned ${metrics.sample.planned}; executed ${metrics.sample.executed}; not executed ${metrics.sample.notExecuted}; independently reviewed ${metrics.sample.independentlyReviewed}; human decisions ${metrics.sample.humanDecided}.`, "", "| Indicator | Numerator | Denominator | Rate | Evidence |", "| --- | ---: | ---: | ---: | --- |"];
  for (const [key, item] of Object.entries(metrics.metrics)) lines.push(`| ${key} | ${item.numerator} | ${item.denominator} | ${percent(item.rate)} | ${item.source} |`);
  lines.push("", "A missing denominator is not a measured zero or a success. Reviewer scores do not measure human acceptance.", "", "## Negative cases", "");
  if (!metrics.negativeCases.length) lines.push("No blocking findings in the executed reviewed cases. This is not a universal guarantee.");
  else for (const item of metrics.negativeCases) lines.push(`- ${escape(item.id)}: ${escape(item.failures.join(", "))}; ${escape(item.findings.map(f => f.claim).join("; "))}`);
  lines.push("", "## Limitations", "", ...metrics.limitations.map(item => "- " + item), "");
  return lines.join("\n");
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { values, positional } = argsFor(process.argv.slice(2), ["--out"]);
    if (positional.length !== 1) throw new Error("Usage: report evaluated-report.json [--out report.md]");
    const text = renderMetrics(computeMetrics(readJSON(positional[0])));
    if (values["--out"]) fs.writeFileSync(values["--out"], text); else process.stdout.write(text);
  } catch (error) { failure(error); }
}
