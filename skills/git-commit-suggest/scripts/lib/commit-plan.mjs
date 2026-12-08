import { lintMessage } from "../check-message.mjs";
import { diagnostic, report } from "./diagnostics.mjs";

export function validatePlan(plan, context, config) {
  const diagnostics = [];
  const fail = (code, message, extra) => diagnostics.push(diagnostic(code, message, extra));
  if (!plan || plan.schemaVersion !== 1 || !Array.isArray(plan.groups) || !Array.isArray(plan.excluded)) return report(null, [diagnostic("PLAN_SCHEMA", "Plano inválido: informe schemaVersion, groups e excluded.")]);
  if (context.blocked) return report(null, [diagnostic("PLAN_CONFLICT", "A seleção contém conflitos não resolvidos.")]);
  if (plan.snapshotId !== context.snapshotId) return report(null, [diagnostic("PLAN_STALE", "O estado da seleção mudou. Recolha o contexto e revise o plano.")]);
  if (!plan.selection || plan.selection.source !== context.source || JSON.stringify(plan.selection.paths ?? []) !== JSON.stringify(context.paths)) fail("PLAN_SELECTION", "A seleção do plano não corresponde ao contexto.");
  const units = new Map(context.changes.flatMap(change => change.units.map(unit => [unit.id, { change, unit }])));
  const claimed = new Set(), assigned = new Set(), excluded = new Set(), groupIds = new Set();
  for (const group of plan.groups) {
    if (!group || typeof group.id !== "string" || !group.id.trim() || groupIds.has(group.id)) { fail("PLAN_GROUP_ID", "IDs de grupos devem ser únicos e não vazios."); continue; }
    groupIds.add(group.id);
    if (typeof group.objective !== "string" || !group.objective.trim() || typeof group.rationale !== "string" || !group.rationale.trim()) fail("PLAN_OBJECTIVE", "Cada grupo precisa de objetivo e justificativa.", { field: group.id });
    if (typeof group.message !== "string") fail("PLAN_MESSAGE", "Cada grupo precisa de uma mensagem.", { field: group.id });
    else diagnostics.push(...lintMessage(group.message, config).diagnostics.map(item => ({ ...item, group: group.id })));
    if (!Array.isArray(group.units) || !group.units.length) { fail("PLAN_GROUP_EMPTY", "Um grupo precisa incluir unidades do contexto.", { field: group.id }); continue; }
    for (const id of group.units) {
      const entry = units.get(id);
      if (!entry) { fail("PLAN_UNKNOWN_UNIT", "Unidade não encontrada no contexto.", { field: group.id }); continue; }
      if (claimed.has(id)) fail("PLAN_DUPLICATE_UNIT", "Uma unidade foi atribuída mais de uma vez.", { path: entry.change.path });
      claimed.add(id); assigned.add(id);
      if (entry.change.omitted || entry.change.truncated) fail("PLAN_UNREAD_UNIT", "Leia o conteúdo completo antes de atribuir esta unidade; ou exclua-a explicitamente.", { path: entry.change.path });
    }
  }
  for (const item of plan.excluded) {
    if (!item || !units.has(item.unit) || typeof item.reason !== "string" || !item.reason.trim()) { fail("PLAN_EXCLUSION", "Exclusão exige unidade válida e motivo."); continue; }
    if (claimed.has(item.unit)) fail("PLAN_DUPLICATE_UNIT", "Unidade atribuída e excluída, ou excluída mais de uma vez.");
    claimed.add(item.unit); excluded.add(item.unit);
  }
  const unassigned = [...units.keys()].filter(id => !claimed.has(id));
  if (unassigned.length) fail("PLAN_UNASSIGNED", "Existem unidades sem grupo ou exclusão explícita.");
  const groups = new Map(plan.groups.filter(group => group && typeof group.id === "string").map(group => [group.id, group]));
  const visiting = new Set(), visited = new Set();
  function visit(id) {
    if (visiting.has(id)) { fail("PLAN_DEPENDENCY_CYCLE", "Dependências de grupos contêm um ciclo."); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    const dependencies = groups.get(id)?.dependsOn ?? [];
    if (!Array.isArray(dependencies)) fail("PLAN_DEPENDENCY", "dependsOn precisa ser uma lista de IDs.", { field: id });
    else for (const dependency of dependencies) {
      if (!groups.has(dependency)) fail("PLAN_DEPENDENCY", "Dependência aponta para grupo inexistente.", { field: id });
      else visit(dependency);
    }
    visiting.delete(id); visited.add(id);
  }
  for (const id of groups.keys()) visit(id);
  return report({ snapshotId: context.snapshotId, coverage: { selectedUnits: units.size, assigned: assigned.size, excluded: excluded.size, unassigned: unassigned.length, partial: excluded.size > 0 || context.truncated || context.changes.some(change => change.omitted) }, groups: plan.groups.map(group => ({ id: group?.id, objective: group?.objective, paths: [...new Set((Array.isArray(group?.units) ? group.units : []).flatMap(id => units.has(id) ? [units.get(id).change.path] : []))] })) }, diagnostics);
}
