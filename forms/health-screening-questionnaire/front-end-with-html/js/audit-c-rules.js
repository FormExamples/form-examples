// AUDIT-C (Alcohol Use Disorders Identification Test — Consumption), Bush et
// al. 1998. Ports front-end-with-svelte/src/lib/engine/audit-c-rules.ts line
// for line. Identical structure and scoring to
// forms/alcohol-use-disorders-identification-test-consumption/ and the
// alcohol domain in forms/perioperative-optimization/.

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/** The three AUDIT-C items, in instrument order. */
function auditCItems(data) {
  const s = data.smokingAlcohol;
  return [num(s.auditCFrequency), num(s.auditCTypicalQuantity), num(s.auditCBingeFrequency)];
}

/** The AUDIT-C items still needed. Items 2 and 3 do not apply to a person who never drinks. */
function missingAuditCItems(data) {
  const items = auditCItems(data);
  if (items[0] === 0) return [];
  return items.flatMap((v, i) => (v === null ? [`AUDIT-C question ${i + 1}`] : []));
}

/** Points from the AUDIT-C items answered so far, or `null` when none is. */
function computeMinimumAuditCScore(data) {
  const items = auditCItems(data);
  if (items.every((v) => v === null)) return null;
  return items.reduce((sum, v) => sum + (v ?? 0), 0);
}

/** AUDIT-C total score, 0 to 12, or `null` while a needed item is unanswered. */
function computeAuditCScore(data) {
  return missingAuditCItems(data).length === 0 ? computeMinimumAuditCScore(data) : null;
}

/**
 * AUDIT-C band. The at-risk threshold is 5 for men and 4 for everybody else, so a person
 * whose sex is not recorded gets the more cautious threshold. The higher-risk threshold is 8.
 * A band already reached stands while an item is unanswered; `low` needs the full score.
 */
function computeAuditCBand(data) {
  const score = computeMinimumAuditCScore(data);
  if (score === null) return '';
  if (score >= 8) return 'higher-risk';
  if (score >= (data.patient.sex === 'male' ? 5 : 4)) return 'increasing-risk';
  return computeAuditCScore(data) === null ? '' : 'low';
}

/** Fired-rule audit trail for AUDIT-C. */
function evaluateAuditC(data) {
  const score = computeMinimumAuditCScore(data);
  const band = computeAuditCBand(data);
  if (score === null || !band) return [];
  return [
    {
      ruleId: 'R-AUDITC-SCORE',
      instrument: 'audit-c',
      component: 'AUDIT-C total',
      score,
      band,
      category: 'audit-c-band',
      description: `AUDIT-C score ${computeAuditCScore(data) === null ? 'at least ' : ''}${score} of 12 is banded ${band}.`
    }
  ];
}

export { computeAuditCScore, computeAuditCBand, evaluateAuditC, computeMinimumAuditCScore, missingAuditCItems };
