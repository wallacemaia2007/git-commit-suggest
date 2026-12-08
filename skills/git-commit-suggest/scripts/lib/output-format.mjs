import { validateMessage } from "./message.mjs";
import { getDefaultConfig } from "../options.mjs";

export function presentationPreset(mode, preset) {
  if (mode !== undefined && !["compact", "standard", "detailed"].includes(mode)) throw new Error("Unknown mode; use compact, standard or detailed.");
  if (mode !== undefined && preset !== undefined) throw new Error("Choose --mode or --preset, not both.");
  return mode === undefined || mode === "standard" ? preset : mode;
}

export function serializeMessage(message, config = getDefaultConfig(), format = "text") {
  if (!["text", "json"].includes(format)) throw new Error("Unknown format; use text or json.");
  const text = String(message).replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trimEnd();
  const checked = validateMessage(text, config);
  if (!checked.valid) throw new Error("Cannot serialize an invalid commit message.");
  // A conservative last barrier for recognizable credentials, not a complete scanner.
  if (/(?:\bgh[pousr]_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}|\bAKIA[A-Z0-9]{16}\b|-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----)/.test(text)) throw new Error("Message contains a suspected credential; remove it before serialization.");
  if (format === "text") return text;
  const lines = text.split("\n");
  const match = lines[0].match(/^([a-z][a-z0-9-]*)(?:\(([^()]+)\))?(!)?: (.+)$/);
  const body = lines.slice(config.bodySeparator === "dash" ? 3 : 2);
  const footerIndex = body.findIndex((line, index) => (index === 0 || body[index - 1] === "") && /^(?:BREAKING CHANGE|[A-Za-z0-9-]+)(?:: | #)\S/.test(line));
  const details = (footerIndex < 0 ? body : body.slice(0, footerIndex)).filter(line => line.startsWith("- ")).map(line => line.slice(2));
  const footers = footerIndex < 0 ? [] : body.slice(footerIndex);
  return {
    schemaVersion: 1,
    subject: { type: match[1], scope: match[2] ?? null, breaking: Boolean(match[3]) || footers.some(line => /^BREAKING[ -]CHANGE:/.test(line)), description: match[4] },
    details, footers, bodySeparator: config.bodySeparator, message: text
  };
}
