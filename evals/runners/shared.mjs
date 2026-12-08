import fs from "node:fs";

export const readJSON = file => JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
export function argsFor(args, flags) {
  const values = {}, positional = [];
  for (let index = 0; index < args.length; index++) {
    const value = args[index];
    if (!value.startsWith("--")) { positional.push(value); continue; }
    if (!flags.includes(value) || values[value] !== undefined || !args[index + 1] || args[index + 1].startsWith("--")) throw new Error("Invalid or repeated evaluation option.");
    values[value] = args[++index];
  }
  return { values, positional };
}
export function output(value, file) {
  const text = JSON.stringify(value, null, 2) + "\n";
  if (file) fs.writeFileSync(file, text);
  else process.stdout.write(text);
}
export function failure(error) {
  console.error(error.message);
  process.exitCode = 1;
}
