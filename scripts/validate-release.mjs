import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { validateSkill } from "./validate-skill.mjs";

const cwd = process.cwd();
const root = fs.mkdtempSync(path.join(os.tmpdir(), "gcs-release-"));
function run(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd, encoding: "utf8", windowsHide: true, maxBuffer: 8 * 1024 * 1024, ...options });
  if (result.status !== 0) throw new Error(`Validation command failed: ${path.basename(command)} ${args[0] ?? ""}\n${result.stderr || result.stdout}`);
  return result.stdout;
}
function assert(condition, message) { if (!condition) throw new Error(message); }
try {
  const npmCli = process.env.npm_execpath ?? path.join(path.dirname(process.execPath), "node_modules", "npm", "bin", "npm-cli.js");
  assert(fs.existsSync(npmCli), "Run via npm run validate:release so npm_execpath is available.");
  const structureErrors = validateSkill(path.join(cwd, "skills", "git-commit-suggest"));
  assert(structureErrors.length === 0, structureErrors.join("; "));
  const packed = JSON.parse(run(process.execPath, [npmCli, "pack", "--json", "--pack-destination", root]))[0];
  const files = new Set(packed.files.map(file => file.path));
  for (const required of ["bin/cli.js", "bin/resolve-skill.mjs", "skills/git-commit-suggest/SKILL.md", "skills/git-commit-suggest/scripts/check-message.mjs", "skills/git-commit-suggest/scripts/doctor.mjs", "skills/git-commit-suggest/scripts/lib/commit-plan.mjs", "skills/git-commit-suggest/references/commit-plan.md", "examples/hooks/commit-msg", "examples/ci/check-commits.mjs"]) assert(files.has(required), `Package missing ${required}`);
  assert(!files.has("skills/git-commit-suggest/config.json"), "Personal configuration must not be packaged");
  for (const required of ["skills/git-commit-suggest/agents/openai.yaml", "README.pt-BR.md", "SECURITY.md", "docs/DISTRIBUTION.md", "skills/git-commit-suggest/scripts/lib/message.mjs", "skills/git-commit-suggest/scripts/lib/output-format.mjs"]) assert(files.has(required), `Package missing ${required}`);
  const forbidden = /^(?:\.local\/|\.github\/|\.agents\/|\.claude-plugin\/|\.codex-plugin\/|\.codex-marketplace\/|tests\/|evals\/|scripts\/|assets\/|docs\/(?:validation|v1\.4)\/)|(?:^|\/)(?:AGENTS|CLAUDE)\.md$|\.(?:log|tgz)$/;
  for (const file of files) assert(!forbidden.test(file), `Development or internal file must not be packaged: ${file}`);
  const installation = path.join(root, "installation");
  run(process.execPath, [npmCli, "install", "--prefix", installation, path.join(root, packed.filename), "--ignore-scripts", "--no-audit", "--no-fund"]);
  const installed = path.join(installation, "node_modules", "git-commit-suggest");
  for (const file of files) {
    if (!file.endsWith(".md")) continue;
    const text = fs.readFileSync(path.join(installed, file), "utf8");
    for (const [, reference] of text.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(?:https?:|mailto:|#)/.test(reference)) continue;
      const target = path.resolve(path.dirname(path.join(installed, file)), decodeURIComponent(reference.split("#")[0]));
      const relative = path.relative(installed, target);
      assert(relative !== ".." && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative) && fs.existsSync(target), `Package documentation has an unavailable reference: ${file}`);
    }
  }
  const cli = path.join(installed, "bin", "cli.js");
  const checker = path.join(installed, "skills", "git-commit-suggest", "scripts", "check-message.mjs");
  const helper = path.join(installed, "skills", "git-commit-suggest", "scripts");
  const pilots = [];
  for (const kind of ["small", "history", "monorepo"]) {
    const project = path.join(root, kind); fs.mkdirSync(project);
    run("git", ["init", "-b", "main"], { cwd: project });
    run("git", ["config", "core.autocrlf", "false"], { cwd: project });
    run("git", ["config", "core.hooksPath", path.join(project, "no-hooks")], { cwd: project });
    fs.writeFileSync(path.join(project, ".git-commit-suggest.json"), JSON.stringify({ detailCount: { min: 0 }, ...(kind === "monorepo" ? { scopeMappings: [{ pattern: "apps/api/**", scope: "api" }, { pattern: "apps/web/**", scope: "web" }] } : {}) }));
    if (kind === "history") {
      fs.writeFileSync(path.join(project, "client.js"), "timeout = 0;\n");
      run("git", ["add", "."], { cwd: project });
      run("git", ["-c", "user.name=Release Test", "-c", "user.email=release@example.test", "commit", "--no-gpg-sign", "-m", "feat(api): add client"], { cwd: project });
      fs.writeFileSync(path.join(project, "client.js"), "timeout = 5000;\n");
      run("git", ["add", "client.js"], { cwd: project });
      fs.writeFileSync(path.join(project, "client.js"), "timeout = 5000; cache = true;\n");
    } else {
      const files = kind === "small" ? ["src/feature.mjs", "tests/feature.test.mjs"] : ["apps/api/config.js", "apps/web/config.js"];
      for (const file of files) {
        fs.mkdirSync(path.dirname(path.join(project, file)), { recursive: true });
        fs.writeFileSync(path.join(project, file), file.startsWith("tests/") ? "import assert from 'node:assert/strict';\nimport { timeout } from '../src/feature.mjs';\nassert.equal(timeout, 1000);\n" : "export const timeout = 1000;\n");
      }
      if (kind === "small") run(process.execPath, ["--test", "tests/feature.test.mjs"], { cwd: project });
    }
    // First use must work in the installed copy without setup or persistence.
    const personalConfig = path.join(helper, "..", "config.json");
    assert(!fs.existsSync(personalConfig), "First-use pilot must not inherit personal setup");
    const statusBefore = run("git", ["status", "--porcelain"], { cwd: project });
    const context = JSON.parse(run(process.execPath, [path.join(helper, "prepare-context.mjs"), "--history"], { cwd: project }));
    assert(!fs.existsSync(personalConfig), "Context unexpectedly persisted personal preferences");
    assert(!context.empty && !context.blocked, `${kind}: context unavailable`);
    if (kind === "history") {
      assert(context.source === "staged", "History pilot must preserve index selection");
      assert(!context.changes.some(change => change.patch?.includes("cache = true")), "Unstaged cache work leaked into the pilot context");
      assert(context.conventions.history.types.includes("feat"), "History hints missing");
    }
    if (kind === "monorepo") assert(context.suggestedScope === null, "Cross-package changes must not force a scope");
    const message = kind === "history" ? "fix(api): set timeout to 5000" : kind === "monorepo" ? "feat: add timeout configuration across packages" : "feat: add timeout configuration and coverage fixture";
    const checked = JSON.parse(run(process.execPath, [cli, "check", "--ci", "--json"], { cwd: project, input: message }));
    assert(checked.ok, `${kind}: message check failed`);
    assert(run("git", ["status", "--porcelain"], { cwd: project }) === statusBefore, "Read commands changed Git state");
    pilots.push({ kind, ok: true, source: context.source, selectedChanges: context.changes.length, messageValidated: true, firstUseWithoutPersonalConfig: true, scope: "temporary synthetic repository; no productivity measurement" });
  }
  const realContext = JSON.parse(run(process.execPath, [path.join(helper, "prepare-context.mjs"), "--history"]));
  assert(!realContext.blocked, "Real repository context is blocked");
  console.log(JSON.stringify({ schemaVersion: 1, ok: true, package: { version: packed.version, fileCount: files.size, packedBytes: packed.size, unpackedBytes: packed.unpackedSize, personalConfigExcluded: true, developmentFilesExcluded: true, cleanLocalInstall: true }, runtime: { node: process.versions.node, platform: process.platform }, pilots, sourceRepository: { collected: true, selectedChanges: realContext.changes.length } }, null, 2));
} catch (error) { console.error(error.message); process.exitCode = 1; }
finally {
  const relative = path.relative(fs.realpathSync(os.tmpdir()), fs.realpathSync(root));
  if (relative && !relative.startsWith("..") && !path.isAbsolute(relative)) fs.rmSync(root, { recursive: true, force: true });
}
