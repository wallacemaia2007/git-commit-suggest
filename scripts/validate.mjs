import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateSkill } from "./validate-skill.mjs";
import { repositoryRoot, skillSource, skillCopies } from "./sync-skill.mjs";

const manifestDirectories = [".claude-plugin", ".codex-plugin", ".codex-marketplace", ".agents/plugins"];
const requiredManifests = [
  ".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", ".codex-plugin/plugin.json",
  ".codex-marketplace/git-commit-suggest/plugin.json", ".agents/plugins/git-commit-suggest/plugin.json"
];
const ignoredDirectories = new Set([".git", ".local", "node_modules"]);

function filesIn(root, relative = "") {
  const files = [];
  if (!fs.existsSync(path.join(root, relative))) return files;
  for (const entry of fs.readdirSync(path.join(root, relative), { withFileTypes: true })) {
    const file = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory() && !ignoredDirectories.has(entry.name)) files.push(...filesIn(root, file));
    else if (entry.isFile()) files.push(file);
  }
  return files;
}

// Markdown inline/reference links and HTML media/navigation attributes. Fences and
// comments are examples, not rendered links. This is not an external-link linter.
export function readmeReferences(text) {
  const rendered = text.replace(/<!--[\s\S]*?-->/g, "").replace(/^\s*(`{3,}|~{3,})[^\n]*\n[\s\S]*?^\s*\1\s*$/gm, "");
  const references = [];
  for (const match of rendered.matchAll(/\]\(\s*(<[^>]+>|[^\s)]+)(?:\s+["'][^\n]*?["'])?\s*\)|^\s*\[[^\]]+\]:\s*(<[^>]+>|\S+)|\b(?:src|href)\s*=\s*["']([^"']+)["']/gm)) {
    references.push((match[1] ?? match[2] ?? match[3]).replace(/^<|>$/g, "").replaceAll("&amp;", "&"));
  }
  return references;
}

function localReference(reference) {
  // Public-source links in the same repository are also checked against this tree.
  const ownFile = reference.match(/^https:\/\/(?:github\.com\/wallacemaia2007\/git-commit-suggest-skill\/(?:blob|raw)\/main\/|raw\.githubusercontent\.com\/wallacemaia2007\/git-commit-suggest-skill\/main\/)([^?#]+)/);
  if (ownFile) return ownFile[1];
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(reference)) return null;
  return reference.split(/[?#]/)[0];
}

export function validateRepository(root = repositoryRoot) {
  const checks = [];
  const add = (name, errors = [], note = "") => checks.push({ name, errors, note });
  add("Skill frontmatter and canonical references", validateSkill(path.join(root, skillSource)));

  const jsonFiles = new Set(["package.json", `${skillSource}/config.example.json`, ...requiredManifests]);
  for (const directory of manifestDirectories) for (const file of filesIn(root, directory)) if (file.endsWith(".json")) jsonFiles.add(file);
  const personal = `${skillSource}/config.json`;
  if (fs.existsSync(path.join(root, personal))) jsonFiles.add(personal);
  const json = new Map();
  const jsonErrors = [];
  for (const file of jsonFiles) {
    try { json.set(file, JSON.parse(fs.readFileSync(path.join(root, file), "utf8"))); }
    catch { jsonErrors.push(`${file}: missing, unreadable or invalid JSON`); }
  }
  add("JSON configuration and manifests", jsonErrors, `${jsonFiles.size} files; personal config ${jsonFiles.has(personal) ? "checked" : "absent (optional)"}`);

  const versionErrors = [];
  const version = json.get("package.json")?.version;
  if (typeof version !== "string" || !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(version)) versionErrors.push("package.json: missing or invalid version");
  function versions(value, file, location = "") {
    let count = 0;
    if (value && typeof value === "object") {
      for (const [key, item] of Object.entries(value)) {
        const at = location ? `${location}.${key}` : key;
        if (key === "version") {
          count++;
          if (item !== version) versionErrors.push(`${file}#${at}: version differs from package.json`);
        } else count += versions(item, file, at);
      }
    }
    return count;
  }
  for (const [file, value] of json) {
    if (manifestDirectories.some(directory => file.startsWith(`${directory}/`)) && !versions(value, file)) versionErrors.push(`${file}: no plugin version declared`);
  }
  add("Package and manifest versions", versionErrors);

  const copyErrors = [];
  try {
    const copies = skillCopies(root);
    for (const { source, target } of copies) {
      if (!fs.existsSync(path.join(root, target)) || !fs.readFileSync(path.join(root, target)).equals(fs.readFileSync(path.join(root, source)))) copyErrors.push(`${target}: missing or out of sync; run npm run sync`);
    }
    const canonical = fs.readFileSync(path.join(root, skillSource, "SKILL.md"));
    for (const file of filesIn(root).filter(file => path.basename(file) === "SKILL.md" && file !== `${skillSource}/SKILL.md`)) {
      if (!fs.readFileSync(path.join(root, file)).equals(canonical) && !copyErrors.some(error => error.startsWith(`${file}:`))) copyErrors.push(`${file}: differs from canonical SKILL.md`);
    }
  } catch { copyErrors.push("Cannot read canonical skill or generated references"); }
  add("Generated skill and reference copies", copyErrors);

  const readmeErrors = [];
  for (const readme of ["README.md", "README.pt-BR.md"]) {
    let text;
    try { text = fs.readFileSync(path.join(root, readme), "utf8"); }
    catch { readmeErrors.push(`${readme}: missing or unreadable`); continue; }
    for (const reference of readmeReferences(text)) {
      const local = localReference(reference);
      if (!local) continue;
      try {
        const target = path.resolve(root, decodeURIComponent(local));
        const relative = path.relative(root, target);
        if (relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative) || !fs.existsSync(target)) readmeErrors.push(`${readme}: unavailable file ${local}`);
      } catch { readmeErrors.push(`${readme}: malformed local file reference`); }
    }
  }
  add("Local files referenced by both READMEs", readmeErrors);
  return { ok: checks.every(check => !check.errors.length), checks };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = validateRepository(process.argv[2] ? path.resolve(process.argv[2]) : repositoryRoot);
    for (const check of result.checks) {
      console.log(`${check.errors.length ? "FAIL" : "PASS"} ${check.name}${check.note ? ` (${check.note})` : ""}`);
      for (const error of check.errors) console.error(`  - ${error}`);
    }
    console.log(result.ok ? "Repository validation passed." : "Repository validation failed.");
    if (!result.ok) process.exitCode = 1;
  } catch (error) {
    console.error(`Repository validation failed: ${error.code ?? "unreadable repository"}`);
    process.exitCode = 1;
  }
}
