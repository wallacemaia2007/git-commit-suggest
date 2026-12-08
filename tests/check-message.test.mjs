import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { getDefaultConfig as defaults } from "../skills/git-commit-suggest/scripts/options.mjs";
const getDefaultConfig = () => defaults({ legacy: true });
import { validateMessage } from "../skills/git-commit-suggest/scripts/check-message.mjs";

const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourceSkill = path.join(repo, "skills", "git-commit-suggest");

function temporarySkill(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "git-commit-suggest-check-"));
  const skill = path.join(root, "skill");
  fs.cpSync(sourceSkill, skill, { recursive: true });
  fs.rmSync(path.join(skill, "config.json"), { force: true });
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return skill;
}

test("accepts a correctly formatted Conventional Commit within configured limits", () => {
  const result = validateMessage("feat(api): add paging\n\n- Return a page of results\n- Add a cursor", getDefaultConfig());
  assert.deepEqual(result, { valid: true, errors: [] });
});

test("subject-only messages are allowed only when the configured minimum is zero", () => {
  const message = "docs: correct installation example";
  assert.equal(validateMessage(message, getDefaultConfig()).valid, false);
  for (const bodySeparator of ["blank", "dash"]) {
    const config = { ...getDefaultConfig(), bodySeparator, detailCount: { min: 0, max: 0 } };
    assert.equal(validateMessage(message, config).valid, true);
    const separator = bodySeparator === "dash" ? "\n\n-\n" : "\n\n";
    assert.equal(validateMessage(`${message}${separator}- Extra detail`, config).valid, false);
  }
  const optional = { ...getDefaultConfig(), detailCount: { min: 0, max: 2 } };
  assert.equal(validateMessage(message, optional).valid, true);
  assert.equal(validateMessage(`${message}\n\n- Explain the corrected command`, optional).valid, true);
});

test("rejects excessive length, forbidden scopes, and the wrong bullet count", () => {
  const config = { ...getDefaultConfig(), maxSubjectLength: 40, detailCount: { min: 3, max: 3 }, scope: { allow: false, autoDetect: false } };
  const result = validateMessage("feat(api): this subject is definitely too long\n\n- One detail\n- Two details", config);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes("excede o limite")));
  assert.ok(result.errors.some(error => error.includes("Scope não permitido")));
  assert.ok(result.errors.some(error => error.includes("Use de 3 a 3 bullets")));
});

test("rejects malformed Conventional Commit subjects", () => {
  const result = validateMessage("Feat(api): invalid capitalization\n\n- One detail\n- Another detail");
  assert.equal(result.valid, false);
  assert.ok(result.errors.some(error => error.includes("Assunto inválido")));
});

test("rejects subjects with whitespace-only descriptions", () => {
  for (const description of [" ", "\t", "\u00a0"]) {
    const result = validateMessage(`feat(api): ${description}\n\n- First detail\n- Second detail`);
    assert.equal(result.valid, false);
    assert.ok(result.errors.some(error => error.includes("Assunto inválido")));
  }
});

test("accepts the documented breaking change example", () => {
  const examples = fs.readFileSync(path.join(sourceSkill, "references", "examples.md"), "utf8");
  const message = examples.match(/## Breaking change[\s\S]*?```text\r?\n([\s\S]*?)```/)[1];
  assert.deepEqual(validateMessage(message), { valid: true, errors: [] });
});

test("accepts footers with both separators without counting continuation lines as bullets", () => {
  for (const bodySeparator of ["blank", "dash"]) {
    const config = { ...getDefaultConfig(), bodySeparator, detailCount: { min: 2, max: 2 } };
    const separator = bodySeparator === "dash" ? "\n\n-\n" : "\n\n";
    const message = `feat(api)!: change response format${separator}- Update response\n- Update clients\n\nBREAKING CHANGE: clients must migrate\n- Read the migration guide\n\nRefs: #123\nReviewed-by: Example\nCloses #456`;
    assert.deepEqual(validateMessage(message, config), { valid: true, errors: [] });
  }
});

test("footers do not bypass detail format or count requirements", () => {
  for (const body of [
    "- First detail\n- Second detail\nBREAKING CHANGE: missing blank line",
    "- First detail\nplain text\n\nRefs: #123",
    "- Only one detail\n\nRefs: #123",
    "Refs: #123",
    "- First detail\n- Second detail\n\nBREAKING CHANGE: "
  ]) {
    assert.equal(validateMessage(`feat(api): update response\n\n${body}`, getDefaultConfig()).valid, false, body);
  }
});

test("uses Unicode code points for the configured subject-length limit", () => {
  const config = { ...getDefaultConfig(), maxSubjectLength: 40 };
  const subject = `feat(ui): ${"界".repeat(30)}`;
  assert.ok(Array.from(subject).length <= 40);
  assert.equal(validateMessage(`${subject}\n\n- First\n- Second`, config).valid, true);
});

test("enforces dash separator and rejects empty or non-bullet details", () => {
  const config = { ...getDefaultConfig(), bodySeparator: "dash" };
  assert.equal(validateMessage("fix(api): handle timeout\n\n-\n- Retry once\n- Return an error", config).valid, true);
  const invalid = validateMessage("fix(api): handle timeout\n\n-\n- \nplain text", config);
  assert.ok(invalid.errors.some(error => error.includes("Cada detalhe")));
  assert.ok(invalid.errors.some(error => error.includes("não podem estar vazios")));
});

test("CLI validates stdin using the saved skill configuration", t => {
  const skill = temporarySkill(t);
  fs.writeFileSync(path.join(skill, "config.json"), JSON.stringify({ ...getDefaultConfig(), setupCompleted: true }));

  const valid = spawnSync(process.execPath, [path.join(skill, "scripts", "check-message.mjs")], {
    input: "fix(api): handle timeout\n\n- Retry once\n- Return a clear error\n",
    encoding: "utf8"
  });
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /Mensagem válida/);

  const invalid = spawnSync(process.execPath, [path.join(skill, "scripts", "check-message.mjs")], {
    input: "fix(api): handle timeout\n\n- Only one detail\n",
    encoding: "utf8"
  });
  assert.equal(invalid.status, 1);
  assert.match(invalid.stderr, /Use de 2 a 4 bullets/);
});

test("CLI validates with optional personal setup without writing preferences", t => {
  const skill = temporarySkill(t);

  const result = spawnSync(process.execPath, [path.join(skill, "scripts", "check-message.mjs")], {
    input: "fix(api): handle timeout\n\n- Retry once\n- Return an error\n",
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.existsSync(path.join(skill, "config.json")), false);
});

test("CLI validates through a linked skill directory instead of silently succeeding", t => {
  const skill = temporarySkill(t);
  fs.writeFileSync(path.join(skill, "config.json"), JSON.stringify({ ...getDefaultConfig(), setupCompleted: true }));
  const link = path.join(path.dirname(skill), "skill-link");
  try { fs.symlinkSync(skill, link, process.platform === "win32" ? "junction" : "dir"); }
  catch (error) { if (["EPERM", "EACCES", "ENOTSUP"].includes(error.code)) return t.skip(`symlink unavailable: ${error.code}`); throw error; }

  for (const [input, status, output] of [
    ["invalid message\n", 1, /Assunto inválido/],
    ["fix(api): handle timeout\n\n- Retry once\n- Return an error\n", 0, /Mensagem válida/]
  ]) {
    const result = spawnSync(process.execPath, [path.join(link, "scripts", "check-message.mjs")], { input, encoding: "utf8" });
    assert.equal(result.status, status, result.stderr);
    assert.match(result.stdout + result.stderr, output);
  }
});

test("top-level CLI check routes to the installed skill without running the installer", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "git-commit-suggest-cli-check-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const scripts = path.join(root, ".agents", "skills", "git-commit-suggest", "scripts");
  fs.mkdirSync(scripts, { recursive: true });
  fs.writeFileSync(path.join(scripts, "configure.mjs"), "// resolver marker\n");
  fs.writeFileSync(path.join(scripts, "check-message.mjs"), 'process.stdin.setEncoding("utf8"); let text = ""; process.stdin.on("data", chunk => text += chunk); process.stdin.on("end", () => console.log(`checked:${text.trim()}`));\n');

  const result = spawnSync(process.execPath, [path.join(repo, "bin", "cli.js"), "check"], {
    cwd: root,
    input: "feat(api): add paging\n",
    encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /checked:feat\(api\): add paging/);
});
