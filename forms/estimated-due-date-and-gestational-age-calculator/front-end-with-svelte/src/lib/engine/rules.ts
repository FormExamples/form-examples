import type { AssessmentData, FiredRule } from './types.js';

export function evaluatePregnancyDating(data: Partial<AssessmentData>) {
  const d = data || {};
  const p = d.dating || ({} as Partial<AssessmentData['dating']>);
  const firedRules: FiredRule[] = [];
  const missingItems: string[] = [];

  const lmpStr = p.lmpDate || '';
  const refStr = p.referenceDate || '';
  const cycleDays =
    typeof p.cycleLengthDays === 'number' &&
    Number.isFinite(p.cycleLengthDays) &&
    p.cycleLengthDays >= 21
      ? p.cycleLengthDays
      : null;

  if (!lmpStr) missingItems.push('First day of last menstrual period (LMP)');
  if (!refStr) missingItems.push('Assessment reference date');
  if (cycleDays === null) missingItems.push('Typical menstrual cycle length (days)');

  let gaWeeks: number | null = null;
  let gaRemDays: number | null = null;
  let eddIso = '';

  if (lmpStr && refStr && cycleDays !== null) {
    const lmpMs = Date.parse(`${lmpStr}T00:00:00Z`);
    const refMs = Date.parse(`${refStr}T00:00:00Z`);
    const elapsedDays = Math.round((refMs - lmpMs) / 86400000);
    // Dates that cannot describe a current pregnancy are not calculated. The
    // 45-week ceiling is this form's own plausibility limit.
    if (elapsedDays < 0) missingItems.push('LMP on or before the assessment date');
    else if (elapsedDays >= 45 * 7)
      missingItems.push('LMP within 45 weeks of the assessment date (check the dates)');
    if (
      Number.isFinite(lmpMs) &&
      Number.isFinite(refMs) &&
      elapsedDays >= 0 &&
      elapsedDays < 45 * 7
    ) {
      const cycleAdj = cycleDays - 28;
      const totalDays = Math.max(0, elapsedDays - cycleAdj);
      gaWeeks = Math.floor(totalDays / 7);
      gaRemDays = totalDays % 7;
      const eddDate = new Date(lmpMs + (280 + cycleAdj) * 86400000);
      eddIso = eddDate.toISOString().slice(0, 10);
      firedRules.push({
        id: 'R-EDD-NAEGELE',
        instrument: 'naegele-edd',
        points: gaWeeks,
        band: '',
        category: 'gestational-age',
        description: `Gestational age = ${gaWeeks}w + ${gaRemDays}d; Naegele EDD = ${eddIso} (cycle length ${cycleDays} days).`
      });
    }
  }
  return { gaWeeks, gaRemDays, eddIso, firedRules, missingItems };
}
