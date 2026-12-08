import { spawnSync } from "node:child_process";

export function git(cwd, args, { optional = false } = {}) {
  const result = spawnSync("git", ["--no-pager", "-c", "core.quotepath=false", "-c", "core.fsmonitor=false", ...args], {
    cwd, encoding: "utf8", maxBuffer: 16 * 1024 * 1024, windowsHide: true
  });
  if (optional && result.status !== 0) return null;
  if (result.error?.code === "ENOBUFS") throw new Error("Diff muito grande. Limite os arquivos usando -- caminhos.");
  if (result.error) throw new Error("Não foi possível executar Git.");
  if (result.status !== 0) throw new Error(`Git falhou (${args[0]}). Confira o repositório e os caminhos selecionados.`);
  return result.stdout;
}

export function gitRoot(cwd) {
  return git(cwd, ["rev-parse", "--show-toplevel"]).replace(/\r?\n$/, "");
}
