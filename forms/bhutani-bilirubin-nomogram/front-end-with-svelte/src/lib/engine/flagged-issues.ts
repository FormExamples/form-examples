// Flagged-issue detection. Independent of the risk zone, this module raises
// clinician-facing safety flags (spec §5). Rows mirror the
// `bhutani_bilirubin_nomogram_grade_flag` SQL table.

import type { AssessmentData, FlaggedIssue, GradingResult } from './types';
import {
  NICE_MAX_HOURS,
  NICE_MIN_WEEKS,
  NOMOGRAM_MAX_HOURS,
  NOMOGRAM_MIN_HOURS,
  NOMOGRAM_MIN_WEEKS,
  roundOne
} from './bhutani-rules';

export function detectFlaggedIssues(data: AssessmentData, grade: GradingResult): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];

  const tsb = roundOne(data.measurement.totalSerumBilirubinUmolL);
  const age = roundOne(data.measurement.ageHours);
  const weeks = data.identification.gestationalAgeWeeks;
  const thresholdFor = grade.provisional
    ? 'the highest line for any gestation and age still possible'
    : 'for this gestation and age';

  // ─── Above exchange-transfusion threshold (HIGH) ────────────
  if (grade.aboveExchange) {
    flags.push({
      id: 'F-ABOVE-EXCHANGE-001',
      category: 'above-exchange',
      priority: 'high',
      description: `TSB ${tsb} µmol/L is at or above the exchange-transfusion threshold (${grade.exchangeThreshold} µmol/L, ${thresholdFor}) — medical emergency`,
      suggestedAction:
        'Urgent senior / neonatal review; start intensive phototherapy immediately and prepare for exchange transfusion per local protocol.'
    });
  }

  // ─── Above phototherapy threshold (HIGH) ────────────────────
  if (grade.abovePhototherapy && !grade.aboveExchange) {
    flags.push({
      id: 'F-ABOVE-PHOTOTHERAPY-001',
      category: 'above-phototherapy',
      priority: 'high',
      description: `TSB ${tsb} µmol/L is at or above the phototherapy threshold (${grade.phototherapyThreshold} µmol/L, ${thresholdFor})`,
      suggestedAction:
        'Start phototherapy per the gestation-specific NICE chart and repeat the TSB within 4–6 hours.'
    });
  }

  // ─── High-risk zone (HIGH) ──────────────────────────────────
  if (grade.riskZone === 'high') {
    flags.push({
      id: 'F-HIGH-RISK-ZONE-001',
      category: 'high-risk-zone',
      priority: 'high',
      description:
        'TSB is at or above the 95th percentile for age (high-risk zone) — highest probability of subsequent significant hyperbilirubinaemia',
      suggestedAction:
        'Ensure timely re-testing, review against the treatment thresholds, and arrange close follow-up.'
    });
  }

  // ─── Early jaundice (HIGH) ──────────────────────────────────
  if (data.riskFactors.earlyOnsetUnder24h === 'yes') {
    flags.push({
      id: 'F-EARLY-JAUNDICE-001',
      category: 'early-jaundice',
      priority: 'high',
      description: 'Jaundice onset before 24 hours of age — pathological until proven otherwise',
      suggestedAction:
        'Urgent investigation: measure TSB now and repeat, check blood group / DAT and full blood count, and seek senior review.'
    });
  }

  // ─── Risk factors present (MEDIUM) ──────────────────────────
  if (grade.firedRiskFactors.length > 0) {
    const names = grade.firedRiskFactors.map((f) => f.label).join('; ');
    flags.push({
      id: 'F-RISK-FACTORS-001',
      category: 'risk-factors',
      priority: 'medium',
      description: `${grade.firedRiskFactors.length} recognised risk factor(s) present: ${names}`,
      suggestedAction:
        'Lower the effective threshold for concern and reassess sooner; correlate with the treatment thresholds.'
    });
  }

  // ─── High-intermediate zone (MEDIUM) ────────────────────────
  if (grade.riskZone === 'high-intermediate') {
    flags.push({
      id: 'F-HIGH-INTERMEDIATE-ZONE-001',
      category: 'high-risk-zone',
      priority: 'medium',
      description:
        'TSB in the 75th–95th percentile band (high-intermediate zone) — increased probability of subsequent significant hyperbilirubinaemia',
      suggestedAction: 'Closer surveillance and earlier re-measurement of TSB.'
    });
  }

  // ─── No NICE threshold (MEDIUM) ─────────────────────────────
  const beyondNice = age !== null && (age < 0 || age >= NICE_MAX_HOURS);
  if (grade.gestationBand === 'under23' || beyondNice) {
    flags.push({
      id: 'F-NO-NICE-THRESHOLD-001',
      category: 'other',
      priority: 'medium',
      description: `NICE CG98 has thresholds only from ${NICE_MIN_WEEKS} weeks' gestation and for age 0 to under ${NICE_MAX_HOURS} h (28 days) — none applies to this baby`,
      suggestedAction:
        'Re-check the recorded gestational age and age in hours; if they are right, seek specialist neonatal advice.'
    });
  }

  // ─── Gestation below the nomogram (LOW) ─────────────────────
  if (weeks !== null && weeks < NOMOGRAM_MIN_WEEKS) {
    flags.push({
      id: 'F-GESTATION-OUTSIDE-NOMOGRAM-001',
      category: 'other',
      priority: 'low',
      description: `The nomogram covers babies born at ${NOMOGRAM_MIN_WEEKS} weeks or more — no risk zone is assigned at ${weeks} weeks`,
      suggestedAction: 'Use the gestation-specific treatment thresholds, not a risk zone.'
    });
  }

  // ─── Out-of-range age (LOW) ─────────────────────────────────
  if (grade.outOfRange) {
    flags.push({
      id: 'F-OUT-OF-RANGE-AGE-001',
      category: 'other',
      priority: 'low',
      description: `Age ${age} h is outside the nomogram (${NOMOGRAM_MIN_HOURS}–${NOMOGRAM_MAX_HOURS} h) — no risk zone is assigned`,
      suggestedAction:
        'Re-check the recorded age at measurement; use the treatment thresholds, not a risk zone.'
    });
  }

  // ─── Incomplete assessment (LOW) ────────────────────────────
  if (grade.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete',
      priority: 'low',
      description: `Missing input(s): ${grade.missingItems.join(', ')} — the result is incomplete`,
      suggestedAction: 'Record the missing input(s) and re-classify.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
