import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { loadDataset } from "./dataset.mjs";

export function validateDataset() {
  const dataset = loadDataset();
  return { schemaVersion: 1, ok: true, cases: dataset.cases.length, categories: dataset.counts, development: dataset.cases.filter(c => c.split === "development").length, holdout: dataset.cases.filter(c => c.split === "holdout").length, inputsSha256: dataset.inputsSha256, scope: "Pinned files, licenses, complete selected patches, sanitization markers and independently curated expectations; not model quality" };
}
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try { console.log(JSON.stringify(validateDataset(), null, 2)); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
