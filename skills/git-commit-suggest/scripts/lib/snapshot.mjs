import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { git } from "./git.mjs";

export const digest = value => crypto.createHash("sha256").update(value).digest("hex");

function fileDigest(file) {
  const hash = crypto.createHash("sha256");
  const descriptor = fs.openSync(file, "r");
  try {
    const buffer = Buffer.alloc(65536);
    let count;
    while ((count = fs.readSync(descriptor, buffer, 0, buffer.length, null)) > 0) hash.update(buffer.subarray(0, count));
    return hash.digest("hex");
  } finally { fs.closeSync(descriptor); }
}

export function identifyChange(root, change, detail) {
  let fingerprint;
  if (detail.patch !== undefined) fingerprint = digest(detail.patch);
  else if (change.source === "untracked" && (!detail.omitted || detail.omitted === "binary")) fingerprint = fileDigest(path.join(root, change.path));
  else if (change.source === "staged") fingerprint = digest(git(root, ["ls-files", "--stage", "-z", "--", `:(literal)${change.path}`]));
  else {
    try {
      const stat = fs.lstatSync(path.join(root, change.path));
      fingerprint = digest(JSON.stringify({ size: stat.size, mtimeMs: stat.mtimeMs, mode: stat.mode, link: stat.isSymbolicLink() ? fs.readlinkSync(path.join(root, change.path)) : null }));
    } catch (error) { if (error.code !== "ENOENT") throw error; fingerprint = "deleted"; }
  }
  const id = digest(JSON.stringify([change.source, change.path, change.previousPath ?? null, fingerprint]));
  const patch = detail.patch ?? "";
  const headers = [...patch.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@[^\n]*/gm)];
  const units = headers.map((header, index) => ({
    id: digest(`${id}:${index}:${patch.slice(header.index, headers[index + 1]?.index)}`), kind: "hunk", header: header[0],
    oldStart: Number(header[1]), oldCount: Number(header[2] ?? 1), newStart: Number(header[3]), newCount: Number(header[4] ?? 1)
  }));
  return { id, units: units.length ? units : [{ id, kind: "file" }] };
}

export function snapshotId(root, changes) {
  return digest(JSON.stringify([root, changes.map(change => change.id)]));
}
