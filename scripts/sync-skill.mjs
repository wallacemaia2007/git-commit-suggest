import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const repositoryRoot = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
export const skillSource = "skills/git-commit-suggest";

// References are mirrored too so identical SKILL.md copies retain valid relative links.
export function skillCopies(root = repositoryRoot) {
  const copies = [{ source: `${skillSource}/SKILL.md`, target: "SKILL.md" }];
  function visit(relative) {
    for (const entry of fs.readdirSync(path.join(root, skillSource, relative), { withFileTypes: true })) {
      const file = `${relative}/${entry.name}`;
      if (entry.isDirectory()) visit(file);
      else if (entry.isFile()) copies.push({ source: `${skillSource}/${file}`, target: file });
    }
  }
  visit("references");
  return copies;
}

export function syncSkill(root = repositoryRoot) {
  const changed = [];
  for (const { source, target } of skillCopies(root)) {
    const bytes = fs.readFileSync(path.join(root, source));
    const destination = path.join(root, target);
    if (fs.existsSync(destination) && fs.readFileSync(destination).equals(bytes)) continue;
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.writeFileSync(destination, bytes);
    changed.push(target);
  }
  return changed;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const changed = syncSkill();
    console.log(changed.length ? `Synced ${changed.length} files from ${skillSource}/.` : "Skill copies are already synchronized.");
  } catch (error) {
    console.error(`Skill sync failed: ${error.code ?? error.message}`);
    process.exitCode = 1;
  }
}
