import test from "node:test";
import assert from "node:assert/strict";
import { collectContext } from "../skills/git-commit-suggest/scripts/prepare-context.mjs";
import { allocateContent, previewPatch, textPattern } from "../skills/git-commit-suggest/scripts/lib/context-content.mjs";
import { repository, write } from "./helpers/fixture.mjs";

test("fair allocation redistributes unused capacity and obeys per-file caps", () => {
  assert.deepEqual(allocateContent([{ length: 10, priority: 2 }, { length: 1000, priority: 0 }, { length: 1000, priority: 1 }], 1000, 800), [10, 495, 495]);
  assert.deepEqual(allocateContent([{ length: 1000, priority: 0 }], 1000, 100), [100]);
});

test("large files cannot starve new sources and tests; omitted entries remain inventoried", t => {
  const cwd = repository(t);
  write(cwd, "a.md", "docs\n".repeat(5000));
  write(cwd, "src/new.js", "source\n".repeat(5000));
  write(cwd, "tests/new.test.js", "test\n".repeat(5000));
  write(cwd, ".env", "TOKEN=private");
  const options = { cwd, maxChars: 1200, maxFileChars: 1000 };
  const result = collectContext(options);
  assert.equal(result.changes.length, 4);
  assert.equal(result.budget.includedChars, 1200);
  assert.equal(result.coverage.partial, 3);
  assert.equal(result.coverage.omitted, 1);
  for (const change of result.changes.filter(change => change.content !== undefined)) {
    assert.ok(change.content.length > 0 && change.content.length <= 1000);
    assert.ok(change.readMore.args.includes(change.path));
  }
  assert.deepEqual(collectContext(options), result);
  assert.throws(() => collectContext({ cwd, maxFileChars: 30000 }), /--max-file-chars/);
});

test("patch previews represent multiple hunks and mechanical hints remain textual", () => {
  const patch = "diff --git a/a b/a\n--- a/a\n+++ b/a\n@@ -1 +1 @@\n" + "-old\n+new\n".repeat(50) + "@@ -99 +99 @@\n-other\n+changed\n";
  const preview = previewPatch(patch, 220);
  assert.ok(preview.length <= 220);
  assert.match(preview, /@@ -1/);
  assert.match(preview, /@@ -99/);
  assert.equal(textPattern("--- a\n+++ b\n- a\n+  a\n"), "whitespace-only");
  assert.equal(textPattern("-a\n+b\n"), null);
});
