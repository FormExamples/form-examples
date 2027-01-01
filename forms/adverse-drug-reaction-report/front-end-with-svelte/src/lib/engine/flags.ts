import type { AssessmentData, FlaggedIssue } from './types.js';
import { SERIOUS_REACTIONS, type evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  const seriousness = data?.identification?.seriousness ?? '';
  if (SERIOUS_REACTIONS[seriousness]) {
    flags.push({
      id: 'F-ADR-SERIOUS-OUTCOME-001',
      category: 'expedited-regulatory-report',
      priority: 'high',
      description: `Serious suspected adverse drug reaction (${SERIOUS_REACTIONS[seriousness]}) — reportable whatever the causality score.`,
      suggestedAction:
        'Submit an MHRA Yellow Card (or FDA MedWatch) report now and inform the responsible clinician; do not wait for causality to be established.'
    });
  }
  if (ev.totalScore >= 1 && (riskBand === 'definite-adr' || riskBand === 'probable-adr')) {
    flags.push({
      id: 'F-ADR-SERIOUS-001',
      category: 'expedited-regulatory-report',
      priority: 'high',
      description:
        'Probable or definite adverse drug reaction \u2014 update patient allergy/adverse-reaction record and submit Yellow Card / MedWatch report.',
      suggestedAction:
        'Record reaction details in EHR allergy banner and report to MHRA Yellow Card / FDA MedWatch / local pharmacovigilance.'
    });
  }
  if (seriousness !== 'non-serious' && !SERIOUS_REACTIONS[seriousness]) {
    flags.push({
      id: 'F-ADR-SERIOUSNESS-001',
      category: 'incomplete-assessment',
      priority: 'medium',
      description:
        'Seriousness of the reaction is not recorded, so serious-reaction reporting cannot be ruled out.',
      suggestedAction: 'Record the ICH E2A seriousness criterion.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
