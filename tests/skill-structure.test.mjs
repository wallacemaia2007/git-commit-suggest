import test from "node:test";
import assert from "node:assert/strict";
import { validateSkill } from "../scripts/validate-skill.mjs";
import { temporary, write } from "./helpers/fixture.mjs";

test("skill validation catches missing references and unfinished scaffolds", t => {
  const root = temporary(t);
  write(root, "SKILL.md", '---\nname: sample\ndescription: "Sample task guidance"\n---\n[Guide](references/missing.md)\n[TODO: finish]\n');
  const errors = validateSkill(root);
  assert.ok(errors.some(error => error.includes("Missing reference")));
  assert.ok(errors.some(error => error.includes("scaffold")));
});

test("the packaged skill has valid metadata and resolvable local references", () => {
  assert.deepEqual(validateSkill("skills/git-commit-suggest"), []);
});
