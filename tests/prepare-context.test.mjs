import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { collectContext } from "../skills/git-commit-suggest/scripts/prepare-context.mjs";
import { getDefaultConfig } from "../skills/git-commit-suggest/scripts/options.mjs";

const repo = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourceSkill = path.join(repo, "skills", "git-commit-suggest");

function temporaryDirectory(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "git-commit-context-"));
  assert.equal(path.dirname(path.resolve(root)), path.resolve(os.tmpdir()));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  return root;
}

function git(cwd, ...args) {
  const result = spawnSync("git", args, { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

function commit(cwd) {
  git(cwd, "add", ".");
  git(cwd, "-c", "user.name=Context Test", "-c", "user.email=context@example.test", "commit", "--no-gpg-sign", "-m", "fixture");
}

function fixture(t, files = { "api.js": "initial\n" }) {
  const cwd = temporaryDirectory(t);
  git(cwd, "init", "-b", "main");
  git(cwd, "config", "core.autocrlf", "false");
  git(cwd, "config", "core.hooksPath", path.join(cwd, "no-hooks"));
  for (const [file, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    fs.writeFileSync(path.join(cwd, file), text);
  }
  commit(cwd);
  return cwd;
}

test("auto reads the index version without mixing unstaged content or changing Git state", t => {
  const cwd = fixture(t);
  fs.writeFileSync(path.join(cwd, "api.js"), "staged change\n");
  git(cwd, "add", "api.js");
  fs.writeFileSync(path.join(cwd, "api.js"), "unstaged change\n");
  fs.writeFileSync(path.join(cwd, "new.js"), "new file\n");
  const before = [git(cwd, "status", "--porcelain"), git(cwd, "diff", "--cached"), git(cwd, "diff")];
  const result = collectContext({ cwd });
  assert.equal(result.source, "staged");
  assert.deepEqual(result.counts, { staged: 1, unstaged: 1, untracked: 1 });
  assert.equal(result.changes.length, 1);
  assert.match(result.changes[0].patch, /\+staged change/);
  assert.doesNotMatch(result.changes[0].patch, /unstaged change|new file/);
  assert.deepEqual([git(cwd, "status", "--porcelain"), git(cwd, "diff", "--cached"), git(cwd, "diff")], before);
});

test("auto includes unstaged patches and new UTF-8 files when the index is empty", t => {
  const cwd = fixture(t);
  fs.writeFileSync(path.join(cwd, "api.js"), "working change\n");
  fs.writeFileSync(path.join(cwd, "ação.js"), "export const ação = true;\n");
  const result = collectContext({ cwd });
  assert.equal(result.source, "unstaged");
  assert.match(result.changes.find(change => change.source === "unstaged").patch, /working change/);
  assert.equal(result.changes.find(change => change.path === "ação.js").content, "export const ação = true;\n");
});

test("literal paths isolate a selection and auto is evaluated inside that selection", t => {
  const cwd = fixture(t, { "api.js": "initial\n", "[route].js": "initial\n" });
  fs.writeFileSync(path.join(cwd, "api.js"), "staged\n");
  git(cwd, "add", "api.js");
  fs.writeFileSync(path.join(cwd, "[route].js"), "route change\n");
  const result = collectContext({ cwd, paths: ["[route].js"] });
  assert.equal(result.source, "unstaged");
  assert.deepEqual(result.changes.map(change => change.path), ["[route].js"]);
  assert.equal(collectContext({ cwd, source: "staged", paths: ["[route].js"] }).empty, true);
});

test("all preserves staged and unstaged layers instead of flattening a partially staged file", t => {
  const cwd = fixture(t);
  fs.writeFileSync(path.join(cwd, "api.js"), "index version\n");
  git(cwd, "add", ".");
  fs.writeFileSync(path.join(cwd, "api.js"), "working version\n");
  const result = collectContext({ cwd, source: "all" });
  assert.deepEqual(result.changes.map(change => change.source), ["staged", "unstaged"]);
  assert.match(result.changes[0].patch, /\+index version/);
  assert.match(result.changes[1].patch, /-index version\n\+working version/);
});

test("renames retain both paths and deletions retain their removed content", t => {
  const cwd = fixture(t, { "api.js": "initial\n", "removed.js": "remove me\n" });
  git(cwd, "mv", "api.js", "renamed.js");
  git(cwd, "rm", "removed.js");
  const result = collectContext({ cwd });
  const renamed = result.changes.find(change => change.path === "renamed.js");
  assert.equal(renamed.previousPath, "api.js");
  assert.match(renamed.patch, /rename from api.js/);
  assert.match(result.changes.find(change => change.path === "removed.js").patch, /-remove me/);
});

test("generated and likely sensitive files are listed without exposing their content", t => {
  const cwd = fixture(t);
  for (const [file, text] of [[".env", "TOKEN=secret-fixture-value\n"], ["package-lock.json", "generated-fixture-value\n"], [".env.example", "TOKEN=example\n"]]) {
    fs.writeFileSync(path.join(cwd, file), text);
  }
  git(cwd, "add", ".env", "package-lock.json");
  const result = collectContext({ cwd, source: "all" });
  assert.equal(result.changes.find(change => change.path === ".env").omitted, "sensitive-path");
  assert.equal(result.changes.find(change => change.path === "package-lock.json").omitted, "generated");
  assert.equal(result.changes.find(change => change.path === ".env.example").content, "TOKEN=example\n");
  assert.doesNotMatch(JSON.stringify(result), /secret-fixture-value|generated-fixture-value/);
});

test("binary new files have no decoded content and total patch content respects the budget", t => {
  const cwd = fixture(t);
  fs.writeFileSync(path.join(cwd, "a.bin"), Buffer.from([0, 1, 2, 3]));
  fs.writeFileSync(path.join(cwd, "large.txt"), "x".repeat(3000));
  fs.writeFileSync(path.join(cwd, "later.txt"), "y".repeat(3000));
  const result = collectContext({ cwd, maxChars: 1000 });
  assert.equal(result.changes.find(change => change.path === "a.bin").omitted, "binary");
  assert.equal(result.truncated, true);
  assert.ok(result.changes.filter(change => change.path.endsWith(".txt")).every(change => change.content.length > 0));
  assert.equal(result.changes.reduce((length, change) => length + (change.patch ?? change.content ?? "").length, 0), 1000);
});

test("unresolved conflicts block context generation without returning conflict content", t => {
  const cwd = fixture(t);
  git(cwd, "checkout", "-b", "side");
  fs.writeFileSync(path.join(cwd, "api.js"), "side change\n");
  commit(cwd);
  git(cwd, "checkout", "main");
  fs.writeFileSync(path.join(cwd, "api.js"), "main change\n");
  commit(cwd);
  const merge = spawnSync("git", ["-c", "user.name=Context Test", "-c", "user.email=context@example.test", "merge", "side"], { cwd, encoding: "utf8" });
  assert.equal(merge.status, 1, merge.stderr);
  const result = collectContext({ cwd });
  assert.equal(result.blocked, true);
  assert.equal(result.empty, false);
  assert.deepEqual(result.conflicts, ["api.js"]);
  assert.deepEqual(result.changes, []);
  const skill = path.join(temporaryDirectory(t), "skill");
  fs.cpSync(sourceSkill, skill, { recursive: true });
  fs.writeFileSync(path.join(skill, "config.json"), JSON.stringify({ ...getDefaultConfig(), setupCompleted: true }));
  const cli = spawnSync(process.execPath, [path.join(skill, "scripts", "prepare-context.mjs")], { cwd, encoding: "utf8" });
  assert.equal(cli.status, 2, cli.stderr);
  assert.equal(JSON.parse(cli.stdout).blocked, true);
});

test("empty selections and repositories without commits are handled explicitly", t => {
  const cwd = fixture(t);
  assert.equal(collectContext({ cwd }).empty, true);
  assert.equal(collectContext({ cwd, paths: ["missing"] }).empty, true);
  const initial = temporaryDirectory(t);
  git(initial, "init");
  fs.writeFileSync(path.join(initial, "new.txt"), "first file\n");
  assert.equal(collectContext({ cwd: initial }).changes[0].content, "first file\n");
});

test("context called from a subdirectory keeps paths relative to the repository root", t => {
  const cwd = fixture(t, { "src/api.js": "initial\n", "other.js": "initial\n" });
  fs.writeFileSync(path.join(cwd, "src", "api.js"), "changed\n");
  const result = collectContext({ cwd: path.join(cwd, "src"), paths: ["src/api.js"] });
  assert.deepEqual(result.changes.map(change => change.path), ["src/api.js"]);
});

test("bad options and non-repositories fail instead of returning an empty selection", t => {
  const cwd = temporaryDirectory(t);
  assert.throws(() => collectContext({ cwd, source: "unknown" }), /Source inválido/);
  assert.throws(() => collectContext({ cwd, maxChars: 0 }), /--max-chars/);
  assert.throws(() => collectContext({ cwd }), /Git falhou/);
});

test("CLI uses in-memory defaults on first use and returns saved preferences when present", t => {
  const cwd = fixture(t);
  const skill = path.join(temporaryDirectory(t), "skill");
  fs.cpSync(sourceSkill, skill, { recursive: true });
  fs.rmSync(path.join(skill, "config.json"), { force: true });
  const script = path.join(skill, "scripts", "prepare-context.mjs");
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });
  const missing = run();
  assert.equal(missing.status, 0, missing.stderr);
  assert.equal(JSON.parse(missing.stdout).config.detailCount.min, 0);
  assert.equal(fs.existsSync(path.join(skill, "config.json")), false);
  assert.equal(run("--help").status, 0);
  fs.writeFileSync(path.join(skill, "config.json"), JSON.stringify({ ...getDefaultConfig(), language: "pt-BR", setupCompleted: true }));
  fs.writeFileSync(path.join(cwd, "new.txt"), "new content\n");
  const valid = run("--source", "all", "--", "new.txt");
  assert.equal(valid.status, 0, valid.stderr);
  const context = JSON.parse(valid.stdout);
  assert.equal(context.config.language, "pt-BR");
  assert.equal(context.changes[0].content, "new content\n");
  assert.equal(run("--source", "typo").status, 1);
});

test("top-level CLI routes context and preserves paths after -- without invoking installation", t => {
  const cwd = temporaryDirectory(t);
  const scripts = path.join(cwd, ".agents", "skills", "git-commit-suggest", "scripts");
  fs.mkdirSync(scripts, { recursive: true });
  fs.writeFileSync(path.join(scripts, "configure.mjs"), "throw new Error('configuration must not run');\n");
  fs.writeFileSync(path.join(scripts, "prepare-context.mjs"), "console.log(JSON.stringify(process.argv.slice(2)));\n");
  const result = spawnSync(process.execPath, [path.join(repo, "bin", "cli.js"), "context", "--source", "all", "--", "--agent", "-g"], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), ["--source", "all", "--", "--agent", "-g"]);
  const help = spawnSync(process.execPath, [path.join(repo, "bin", "cli.js"), "--help"], { cwd, encoding: "utf8" });
  assert.equal(help.status, 0, help.stderr);
  assert.match(help.stdout, /context/);
});
