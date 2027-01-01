import type { AssessmentData, FiredRule } from './types.js';

export function evaluatePretermAge(data: Partial<AssessmentData>) {
  const d = data || {};
  const p = d.preterm || ({} as Partial<AssessmentData['preterm']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const chronoWks =
    typeof p.chronologicalAgeWeeks === 'number' &&
    Number.isFinite(p.chronologicalAgeWeeks) &&
    p.chronologicalAgeWeeks >= 0
      ? p.chronologicalAgeWeeks
      : null;
  const gaBirth =
    typeof p.gestationAtBirthWeeks === 'number' &&
    Number.isFinite(p.gestationAtBirthWeeks) &&
    p.gestationAtBirthWeeks >= 22
      ? p.gestationAtBirthWeeks
      : null;

  if (chronoWks === null) missingItems.push('Chronological age since birth (weeks)');
  if (gaBirth === null) missingItems.push('Gestational age at birth (completed weeks)');

  let pretermWeeks: number | null = null;
  let correctedWeeks: number | null = null;
  if (chronoWks !== null && gaBirth !== null) {
    pretermWeeks = gaBirth < 37 ? Math.max(0, 40 - gaBirth) : 0;
    // Negative before the due date: that is so many weeks short of term.
    correctedWeeks = Math.round((chronoWks - pretermWeeks) * 10) / 10;
    firedRules.push({
      id: 'R-PRET-CORR',
      instrument: 'preterm-corrected-age',
      points: Math.round(correctedWeeks),
      band: '',
      category: 'corrected-age',
      description: `Corrected age = ${correctedWeeks} weeks (~${(correctedWeeks / 4.345).toFixed(1)} months; chronological ${chronoWks}w minus ${pretermWeeks}w prematurity).`
    });
  }
  return {
    correctedWeeks,
    pretermWeeks,
    chronoWeeks: chronoWks,
    gaAtBirth: gaBirth,
    firedRules,
    missingItems
  };
}
