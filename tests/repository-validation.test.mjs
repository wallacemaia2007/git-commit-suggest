import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateRepository } from "../scripts/validate.mjs";
import { syncSkill, skillCopies, repositoryRoot } from "../scripts/sync-skill.mjs";
import { temporary, write } from "./helpers/fixture.mjs";

function fixture(t) {
  const root = temporary(t);
  for (const file of ["package.json", ".claude-plugin/plugin.json", ".claude-plugin/marketplace.json", ".codex-plugin/plugin.json", ".codex-marketplace/git-commit-suggest/plugin.json", ".agents/plugins/git-commit-suggest/plugin.json"]) {
    write(root, file, fs.readFileSync(path.join(repositoryRoot, file), "utf8"));
  }
  fs.cpSync(path.join(repositoryRoot, "skills/git-commit-suggest"), path.join(root, "skills/git-commit-suggest"), { recursive: true, filter: file => path.basename(file) !== "config.json" });
  write(root, "README.md", '[Skill](SKILL.md)\n[Guide][guide]\n\n[guide]: docs/guide.md\n<img src="assets/hero.png" />\n<!-- [Planned](missing.gif) -->\n');
  write(root, "README.pt-BR.md", '[English](README.md)\n');
  write(root, "docs/guide.md", "Guide\n");
  write(root, "assets/hero.png", "image fixture");
  syncSkill(root);
  return root;
}
const errors = root => validateRepository(root).checks.flatMap(check => check.errors);

test("repository validation passes without personal configuration and sync is idempotent", t => {
  const root = fixture(t);
  assert.deepEqual(errors(root), []);
  assert.deepEqual(syncSkill(root), []);
  assert.equal(fs.existsSync(path.join(root, "skills/git-commit-suggest/config.json")), false);
});

test("validation detects instruction and reference drift; sync repairs both", t => {
  const root = fixture(t);
  write(root, "SKILL.md", "stale");
  write(root, "references/examples.md", "stale");
  assert.ok(errors(root).some(error => error.startsWith("SKILL.md:")));
  assert.ok(errors(root).some(error => error.startsWith("references/examples.md:")));
  assert.deepEqual(syncSkill(root).sort(), ["SKILL.md", "references/examples.md"]);
  for (const { source, target } of skillCopies(root)) assert.deepEqual(fs.readFileSync(path.join(root, source)), fs.readFileSync(path.join(root, target)));
  assert.deepEqual(errors(root), []);
});

test("validation catches invalid frontmatter name, missing description and long description", t => {
  const root = fixture(t);
  for (const frontmatter of ['name: Invalid_Name\ndescription: "Guide"', 'name: valid-name', `name: valid-name\ndescription: "${"a".repeat(1025)}"`]) {
    write(root, "skills/git-commit-suggest/SKILL.md", `---\n${frontmatter}\n---\n`);
    assert.ok(validateRepository(root).checks[0].errors.length > 0);
  }
});

test("validation catches malformed JSON, missing manifests and nested version drift", t => {
  const root = fixture(t);
  write(root, "skills/git-commit-suggest/config.json", "{");
  write(root, "skills/git-commit-suggest/config.example.json", "{");
  write(root, ".codex-plugin/extra.json", '{"version":"999.0.0"}');
  fs.unlinkSync(path.join(root, ".claude-plugin/plugin.json"));
  const marketplace = JSON.parse(fs.readFileSync(path.join(root, ".claude-plugin/marketplace.json")));
  marketplace.plugins[0].version = "999.0.0";
  write(root, ".claude-plugin/marketplace.json", JSON.stringify(marketplace));
  const found = errors(root);
  for (const file of ["config.json", "config.example.json", "extra.json", ".claude-plugin/plugin.json", "plugins.0.version"]) assert.ok(found.some(error => error.includes(file)), file);
});

test("validation resolves Markdown, reference and HTML links in both README languages", t => {
  const root = fixture(t);
  write(root, "docs/with space.md", "exists");
  fs.appendFileSync(path.join(root, "README.md"), '\n[Space](<docs/with space.md>)\n[Encoded](docs/with%20space.md#anchor)\n[Missing](missing.md)\n[Remote](https://example.test/no-local-file)\n');
  fs.appendFileSync(path.join(root, "README.pt-BR.md"), '<img src="missing.png" />\n[Guide][x]\n[x]: missing-guide.md\n');
  const found = errors(root);
  assert.equal(found.length, 3, found.join("\n"));
  assert.ok(found.some(error => error.includes("missing.md")));
  assert.ok(found.some(error => error.includes("missing.png")));
  assert.ok(found.some(error => error.includes("missing-guide.md")));
});

test("validation checks GitHub and raw media links under the renamed repository", t => {
  const root = fixture(t);
  fs.appendFileSync(path.join(root, "README.md"), '\n[Guide](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/docs/guide.md)\n<img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest/main/assets/hero.png" />\n[Missing](https://github.com/wallacemaia2007/git-commit-suggest/blob/main/docs/missing.md)\n');
  fs.appendFileSync(path.join(root, "README.pt-BR.md"), '<img src="https://raw.githubusercontent.com/wallacemaia2007/git-commit-suggest/main/assets/missing.png" />\n');
  const found = errors(root);
  assert.equal(found.length, 2, found.join("\n"));
  assert.ok(found.some(error => error.includes("docs/missing.md")));
  assert.ok(found.some(error => error.includes("assets/missing.png")));
});

test("validator exits one for broken repositories and never repairs drift", t => {
  const root = fixture(t);
  write(root, "SKILL.md", "outdated");
  const cli = fileURLToPath(new URL("../scripts/validate.mjs", import.meta.url));
  const result = spawnSync(process.execPath, [cli, root], { encoding: "utf8", windowsHide: true });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /FAIL Generated skill/);
  assert.equal(fs.readFileSync(path.join(root, "SKILL.md"), "utf8"), "outdated");
});

test("the actual repository passes all integrity checks", () => {
  assert.deepEqual(errors(repositoryRoot), []);
});
