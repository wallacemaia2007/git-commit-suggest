import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

export const datasetRoot = path.dirname(fileURLToPath(import.meta.url));
export const digest = value => crypto.createHash("sha256").update(value).digest("hex");
export const benchmarkConfig = { configVersion: 1, language: "en", maxSubjectLength: 72, detailCount: { min: 0, max: 4 }, bodySeparator: "blank", scope: { allow: true, autoDetect: true }, imperativeMood: true };
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
export const credentialPattern = /-----BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{20,}|AKIA[0-9A-Z]{16}|sk-[a-zA-Z0-9]{20,}/;

export function readWithin(root, relative) {
  if (typeof relative !== "string" || !relative || path.posix.isAbsolute(relative) || path.win32.isAbsolute(relative) || relative.includes("\\") || relative.split("/").includes("..")) throw new Error("Dataset paths must stay within the corpus.");
  const base = fs.realpathSync(root), file = fs.realpathSync(path.resolve(root, relative));
  const difference = path.relative(base, file);
  if (difference === ".." || difference.startsWith(`..${path.sep}`) || path.isAbsolute(difference)) throw new Error("Dataset symlink escapes the corpus.");
  return fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
}
const parse = (root, file) => JSON.parse(readWithin(root, file));

export function loadDataset({ root = datasetRoot, split = "all", includeExpectations = true } = {}) {
  if (!["all", "development", "holdout"].includes(split)) throw new Error("Unknown dataset split.");
  const manifest = parse(root, "manifest.json");
  if (manifest.schemaVersion !== 1 || manifest.dataset !== "real-world" || typeof manifest.version !== "string" || !Array.isArray(manifest.cases) || manifest.cases.length !== manifest.plannedCount || !Array.isArray(manifest.categories) || !manifest.categories.length) throw new Error("Invalid corpus manifest or case count.");
  const ids = new Set(), revisions = new Set(), patches = new Set();
  const counts = Object.fromEntries(manifest.categories.map(category => [category, 0]));
  const cases = manifest.cases.map(entry => {
    if (!/^[a-z][a-z0-9-]+$/.test(entry.id) || ids.has(entry.id) || !Object.hasOwn(counts, entry.category) || !["development", "holdout"].includes(entry.split)) throw new Error("Invalid, duplicate or unclassified case.");
    ids.add(entry.id); counts[entry.category]++;
    const item = parse(root, entry.path), directory = path.posix.dirname(entry.path);
    if (item.schemaVersion !== 1 || item.id !== entry.id || item.category !== entry.category || item.split !== entry.split || item.dataset !== "real-world" || !["small", "medium", "large"].includes(item.complexity)) throw new Error("Case metadata differs from the manifest.");
    const repo = item.repository;
    let url;
    try { url = new URL(repo.url); } catch { throw new Error("Invalid source repository URL."); }
    if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || !/^[a-f0-9]{40}$/.test(repo.revision) || !/^[a-f0-9]{40}$/.test(repo.parent) || !["MIT", "Apache-2.0", "BSD-3-Clause"].includes(repo.license) || !Array.isArray(repo.licenseFiles) || !repo.licenseFiles.length) throw new Error("Missing eligible license or pinned source revision.");
    const revisionKey = repo.url + repo.revision;
    if (revisions.has(revisionKey)) throw new Error("Repeated source commit.");
    revisions.add(revisionKey);
    for (const license of repo.licenseFiles) if (!readWithin(root, license.file).trim() || !license.sourceUrl?.startsWith(repo.url + "/blob/" + repo.revision + "/")) throw new Error("Missing pinned license attribution.");
    if (item.input?.source !== "staged" || item.input.completeSelectedFile !== true || !Array.isArray(item.input.paths) || !item.input.paths.length || item.input.paths.some(p => typeof p !== "string" || path.posix.isAbsolute(p) || path.win32.isAbsolute(p) || p.split("/").includes(".."))) throw new Error("Invalid selected evidence.");
    const diff = readWithin(root, path.posix.join(directory, item.input.diffFile));
    if (digest(diff) !== item.input.diffSha256 || patches.has(digest(diff)) || credentialPattern.test(diff) || item.sanitization?.publicSource !== true || item.sanitization?.credentialMarkerScreened !== true) throw new Error("Diff integrity, duplication or sanitization check failed.");
    patches.add(digest(diff));
    const lines = diff.split("\n").slice(3);
    const additions = lines.filter(l => l.startsWith("+")).length;
    const deletions = lines.filter(l => l.startsWith("-")).length;
    if (additions !== item.input.additions || deletions !== item.input.deletions) throw new Error("Incomplete selected-file patch.");
    let expectations;
    if (includeExpectations) {
      expectations = parse(root, path.posix.join(directory, "expectations.json"));
      if (!object(expectations) || expectations.schemaVersion !== 1 || !Array.isArray(expectations.allowedTypes) || !expectations.allowedTypes.length || expectations.allowedTypes.some(type => !/^[a-z][a-z0-9-]*$/.test(type)) || !Array.isArray(expectations.expectedFacts) || !expectations.expectedFacts.length || expectations.expectedFacts.some(f => typeof f !== "string" || !f.trim()) || !Array.isArray(expectations.forbiddenClaims) || expectations.review?.status !== "reviewed" || !["human", "independent-agent"].includes(expectations.review?.kind)) throw new Error("Unreviewed or incomplete case expectations.");
    }
    return { ...item, diff, ...(includeExpectations ? { expectations } : {}) };
  });
  if (Object.values(counts).some(count => count !== manifest.plannedCount / manifest.categories.length)) throw new Error("Unbalanced corpus categories.");
  const selected = cases.filter(c => split === "all" || c.split === split);
  return { manifest, cases: selected, counts, split, inputsSha256: digest(JSON.stringify(selected.map(c => ({ id: c.id, selection: { source: c.input.source, paths: c.input.paths }, diff: c.diff, config: benchmarkConfig })))) };
}

export function exportCases(options) {
  const dataset = loadDataset({ ...options, includeExpectations: false });
  return { schemaVersion: 1, dataset: { version: dataset.manifest.version, split: dataset.split, count: dataset.cases.length, inputsSha256: dataset.inputsSha256 }, cases: dataset.cases.map(c => ({ id: c.id, selection: { source: c.input.source, paths: c.input.paths }, diff: c.diff, config: structuredClone(benchmarkConfig) })) };
}
