export function roleOf(file) {
  if (/(^|\/)(?:tests?|__tests__)\//.test(file) || /\.(?:test|spec)\.[^/]+$/.test(file)) return "test";
  if (/\.(?:md|mdx|rst|txt)$/i.test(file) || /(^|\/)docs\//.test(file)) return "documentation";
  return "source";
}

// Give every readable entry a first share, then redistribute unused capacity.
export function allocateContent(entries, total, perFile) {
  const allocations = entries.map(() => 0);
  let remaining = total;
  while (remaining > 0) {
    const active = entries.map((entry, index) => ({ entry, index }))
      .filter(({ entry, index }) => allocations[index] < Math.min(entry.length, perFile))
      .sort((a, b) => a.entry.priority - b.entry.priority || a.index - b.index);
    if (!active.length) break;
    const share = Math.max(1, Math.floor(remaining / active.length));
    for (const { entry, index } of active) {
      const amount = Math.min(share, Math.min(entry.length, perFile) - allocations[index], remaining);
      allocations[index] += amount;
      remaining -= amount;
      if (!remaining) break;
    }
  }
  return allocations;
}

export function previewPatch(patch, limit) {
  if (patch.length <= limit) return patch;
  const chunks = patch.split(/(?=^@@ )/m);
  if (chunks.length < 3 || chunks[0].length >= limit / 2) return patch.slice(0, limit);
  const header = chunks.shift();
  const allocations = allocateContent(chunks.map(text => ({ length: text.length, priority: 0 })), limit - header.length, limit);
  return header + chunks.map((chunk, index) => {
    const excerpt = chunk.slice(0, allocations[index]);
    return excerpt && excerpt.length < chunk.length && !excerpt.endsWith("\n") ? `${excerpt.slice(0, -1)}\n` : excerpt;
  }).join("");
}

export function textPattern(patch) {
  const lines = patch.split("\n");
  const removed = lines.filter(line => line.startsWith("-") && !line.startsWith("---")).map(line => line.slice(1));
  const added = lines.filter(line => line.startsWith("+") && !line.startsWith("+++")).map(line => line.slice(1));
  return removed.length && added.length && removed.join("").replace(/\s/g, "") === added.join("").replace(/\s/g, "") ? "whitespace-only" : null;
}
