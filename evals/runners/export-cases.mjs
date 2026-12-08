import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { exportCases } from "../real-world/dataset.mjs";
import { argsFor, output, failure } from "./shared.mjs";

export { exportCases };
if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  try {
    const { values, positional } = argsFor(process.argv.slice(2), ["--root", "--split", "--out"]);
    if (positional.length) throw new Error("Usage: export-cases [--root dataset] [--split all|development|holdout] [--out file.json]");
    output(exportCases({ root: values["--root"], split: values["--split"] }), values["--out"]);
  } catch (error) { failure(error); }
}
