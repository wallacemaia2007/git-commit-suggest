export const schemaVersion = 1;

export function diagnostic(code, message, { severity = "error", ...location } = {}) {
  return { code, severity, message, ...location };
}

export function report(data, diagnostics = []) {
  return { schemaVersion, ok: !diagnostics.some(item => item.severity === "error"), diagnostics, data };
}

export function emitReport(result, json = false) {
  if (json) console.log(JSON.stringify(result, null, 2));
  else {
    for (const item of result.diagnostics) console.error(`${item.severity}: ${item.code}: ${item.message}`);
    if (result.ok) console.log("OK");
  }
  if (!result.ok) process.exitCode = 1;
}
