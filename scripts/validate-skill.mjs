import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function validateSkill(directory) {
  const errors = [];
  const file = path.join(directory, "SKILL.md");
  if (!fs.existsSync(file)) return ["SKILL.md is missing"];
  const text = fs.readFileSync(file, "utf8");
  const frontmatter = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!frontmatter) return ["YAML frontmatter is missing"];
  const name = frontmatter[1].match(/^name:\s*(.+)$/m)?.[1]?.trim();
  if (!name || name.length > 64 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) errors.push("Invalid skill name");
  let description;
  try { description = JSON.parse(frontmatter[1].match(/^description:\s*(.+)$/m)?.[1] ?? "null"); } catch {}
  if (typeof description !== "string" || !description.trim() || description.length > 1024 || /[<>]/.test(description)) errors.push("Invalid quoted description");
  if (/\[TODO:/.test(text)) errors.push("Unfinished scaffold marker");
  const allowed = new Set(["name", "description", "license", "allowed-tools", "metadata"]);
  for (const [, key] of frontmatter[1].matchAll(/^([a-z-]+):/gm)) if (!allowed.has(key)) errors.push(`Unsupported frontmatter key: ${key}`);
  for (const [, reference] of text.matchAll(/\]\(([^)]+)\)/g)) {
    if (/^(?:https?:|#)/.test(reference)) continue;
    const target = path.resolve(directory, reference.split("#")[0]);
    if (!fs.existsSync(target)) errors.push(`Missing reference: ${reference}`);
  }
  return errors;
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  const errors = validateSkill(process.argv[2] ?? "skills/git-commit-suggest");
  console.log(JSON.stringify({ ok: errors.length === 0, errors }, null, 2));
  if (errors.length) process.exitCode = 1;
}
