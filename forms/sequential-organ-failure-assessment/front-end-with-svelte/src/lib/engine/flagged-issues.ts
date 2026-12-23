import type { AssessmentData, FlaggedIssue, GradingResult, OrganSystem } from './types';
import { deltaText, systemLabel, totalText } from './result-text';

/**
 * Detect clinician-facing safety flags (red flags), independent of the total
 * SOFA score (spec §7):
 *
 *   - Severe single-organ failure (high)  — any system sub-score = 4
 *   - Multi-organ failure (high)          — two or more systems sub-scored >= 3
 *   - Rising SOFA (high)                  — deltaSofa >= 2 (drives Sepsis-3);
 *     against an assumed baseline, only when infection is not ruled out
 *   - Marked deterioration (high)         — deltaSofa >= 4 from a recorded baseline
 *   - High mortality risk (high)          — totalSofa >= 12
 *   - Improving trajectory (low)          — deltaSofa <= -2 (informational)
 *   - Incomplete assessment (medium)      — any scored input missing
 *
 * Rows mirror the `sequential_organ_failure_assessment_grade_flag` SQL table
 * (flag_id, category, priority, description, suggested_action).
 */
export function detectFlaggedIssues(
  data: AssessmentData,
  grade: Pick<
    GradingResult,
    | 'subScores'
    | 'totalSofa'
    | 'complete'
    | 'missingItems'
    | 'deltaSofa'
    | 'baselineAssumed'
    | 'mortalityBand'
    | 'sepsis3'
  >
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  const { subScores, totalSofa, deltaSofa, baselineAssumed, missingItems } = grade;
  const infection = data.baseline.suspectedInfection;
  const delta = deltaText(grade, data.baseline.baselineSofaTotal);

  const systems: OrganSystem[] = [
    'respiration',
    'coagulation',
    'liver',
    'cardiovascular',
    'cns',
    'renal'
  ];
  const failing4 = systems.filter((s) => subScores[s] === 4);
  const failing3plus = systems.filter(
    (s) => subScores[s] !== null && (subScores[s] as number) >= 3
  );

  // ─── Severe single-organ failure (HIGH) ─────────────────────
  if (failing4.length > 0) {
    const names = failing4.map((s) => systemLabel(s)).join(', ');
    flags.push({
      id: 'F-SEVERE-SINGLE-ORGAN-FAILURE-001',
      category: 'severe-single-organ-failure',
      priority: 'high',
      description: `Maximal (sub-score 4) dysfunction in: ${names}.`,
      suggestedAction:
        'Provide or escalate organ support for the affected system and obtain urgent critical-care review.'
    });
  }

  // ─── Multi-organ failure (HIGH) ─────────────────────────────
  if (failing3plus.length >= 2) {
    const names = failing3plus.map((s) => systemLabel(s)).join(', ');
    flags.push({
      id: 'F-MULTI-ORGAN-FAILURE-001',
      category: 'multi-organ-failure',
      priority: 'high',
      description: `Two or more systems severely dysfunctional (sub-score >= 3): ${names}.`,
      suggestedAction:
        'Manage as multi-organ dysfunction: senior critical-care input, source control, and consideration of full organ support.'
    });
  }

  // ─── Rising SOFA (HIGH) ─────────────────────────────────────
  // Without a recorded baseline this is a rise only under the Sepsis-3 assumption,
  // which does not apply once infection is ruled out.
  if (deltaSofa !== null && deltaSofa >= 2 && !(baselineAssumed && infection === 'no')) {
    flags.push({
      id: 'F-RISING-SOFA-001',
      category: 'rising-sofa',
      priority: 'high',
      description: `Delta-SOFA ${delta} — deteriorating organ function.`,
      suggestedAction:
        infection === 'yes'
          ? 'Meets the Sepsis-3 criterion: commence the sepsis six and escalate to critical care.'
          : infection === 'no'
            ? 'Reassess for a precipitant, review the management plan, and consider critical-care escalation.'
            : 'Decide whether infection is suspected: if it is, the Sepsis-3 criterion is met.'
    });
  }

  // ─── Marked deterioration (HIGH) ────────────────────────────
  // "Over the interval" needs two measurements, so an assumed baseline is not enough.
  if (deltaSofa !== null && deltaSofa >= 4 && !baselineAssumed) {
    flags.push({
      id: 'F-MARKED-DETERIORATION-001',
      category: 'marked-deterioration',
      priority: 'high',
      description: `Delta-SOFA ${delta} — marked deterioration over the interval.`,
      suggestedAction:
        'Urgent review: a rapidly rising SOFA over the first 48 hours predicts a mortality of at least 50%.'
    });
  }

  // ─── High mortality risk (HIGH) ─────────────────────────────
  // Ferreira 2001: an initial or highest score above 11 had a mortality above 80%.
  if (totalSofa !== null && totalSofa >= 12) {
    flags.push({
      id: 'F-HIGH-MORTALITY-RISK-001',
      category: 'high-mortality-risk',
      priority: 'high',
      description: `Total SOFA ${totalText(grade)} — high predicted ICU mortality.`,
      suggestedAction:
        'Ensure ceilings of care and treatment-escalation plans are documented and discussed with the patient / family.'
    });
  }

  // ─── Improving trajectory (LOW) ─────────────────────────────
  if (deltaSofa !== null && deltaSofa <= -2) {
    flags.push({
      id: 'F-IMPROVING-TRAJECTORY-001',
      category: 'improving-trajectory',
      priority: 'low',
      description: `Delta-SOFA ${delta} — improving organ function.`,
      suggestedAction:
        'Continue current management; consider de-escalation of organ support as tolerated.'
    });
  }

  // ─── Incomplete assessment (MEDIUM) ─────────────────────────
  if (missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-ASSESSMENT-001',
      category: 'incomplete-assessment',
      priority: 'medium',
      description: `Not recorded: ${missingItems.join(', ')} — ${
        totalSofa === null ? 'the total is withheld.' : 'the total may understate risk.'
      }`,
      suggestedAction: 'Record the missing physiology / laboratory value(s) and re-score.'
    });
  }

  // Sort: high > medium > low.
  const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
  flags.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  return flags;
}
