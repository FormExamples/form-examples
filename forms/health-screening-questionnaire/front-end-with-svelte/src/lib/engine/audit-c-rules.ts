// AUDIT-C (Alcohol Use Disorders Identification Test — Consumption), Bush et
// al. 1998. Identical structure and scoring to
// forms/alcohol-use-disorders-identification-test-consumption/ and the
// alcohol domain in forms/perioperative-optimization/.

import type { AuditCBand, FiredRule, HealthScreeningQuestionnaire } from './types';
import { num, rule } from './utils';

/** The three AUDIT-C items, in instrument order. */
function auditCItems(data: HealthScreeningQuestionnaire): (number | null)[] {
  const s = data.smokingAlcohol;
  return [num(s.auditCFrequency), num(s.auditCTypicalQuantity), num(s.auditCBingeFrequency)];
}

/** The AUDIT-C items still needed. Items 2 and 3 do not apply to a person who never drinks. */
export function missingAuditCItems(data: HealthScreeningQuestionnaire): string[] {
  const items = auditCItems(data);
  if (items[0] === 0) return [];
  return items.flatMap((v, i) => (v === null ? [`AUDIT-C question ${i + 1}`] : []));
}

/** Points from the AUDIT-C items answered so far, or `null` when none is. */
export function computeMinimumAuditCScore(data: HealthScreeningQuestionnaire): number | null {
  const items = auditCItems(data);
  if (items.every((v) => v === null)) return null;
  return items.reduce<number>((sum, v) => sum + (v ?? 0), 0);
}

/** AUDIT-C total score, 0 to 12, or `null` while a needed item is unanswered. */
export function computeAuditCScore(data: HealthScreeningQuestionnaire): number | null {
  return missingAuditCItems(data).length === 0 ? computeMinimumAuditCScore(data) : null;
}

/**
 * AUDIT-C band. The at-risk threshold is 5 for men and 4 for everybody else, so a person
 * whose sex is not recorded gets the more cautious threshold. The higher-risk threshold is 8.
 * A band already reached stands while an item is unanswered; `low` needs the full score.
 */
export function computeAuditCBand(data: HealthScreeningQuestionnaire): AuditCBand {
  const score = computeMinimumAuditCScore(data);
  if (score === null) return '';
  if (score >= 8) return 'higher-risk';
  if (score >= (data.patient.sex === 'male' ? 5 : 4)) return 'increasing-risk';
  return computeAuditCScore(data) === null ? '' : 'low';
}

/** Fired-rule audit trail for AUDIT-C. */
export function evaluateAuditC(data: HealthScreeningQuestionnaire): FiredRule[] {
  const score = computeMinimumAuditCScore(data);
  const band = computeAuditCBand(data);
  if (score === null || !band) return [];
  return [
    rule(
      'R-AUDITC-SCORE',
      'audit-c',
      'AUDIT-C total',
      score,
      band,
      'audit-c-band',
      `AUDIT-C score ${computeAuditCScore(data) === null ? 'at least ' : ''}${score} of 12 is banded ${band}.`
    )
  ];
}
