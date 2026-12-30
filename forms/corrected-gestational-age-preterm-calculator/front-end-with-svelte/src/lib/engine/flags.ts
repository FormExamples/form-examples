import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    correctedWeeks: number | null;
    pretermWeeks: number | null;
    chronoWeeks: number | null;
    gaAtBirth: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.pretermWeeks !== null && ev.pretermWeeks > 0) {
    flags.push({
      id: 'F-PRET-VAX-001',
      category: 'immunization-chronological-rule',
      priority: 'medium',
      description:
        'Routine childhood immunizations MUST follow CHRONOLOGICAL age (not corrected age) per UK Green Book / CDC ACIP.',
      suggestedAction:
        'Schedule vaccinations by chronological date of birth while plotting growth and developmental milestones by corrected age up to 24 months (or 12 months if born 32–36w).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing preterm age input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide chronological age (weeks) and gestational age at birth (weeks).'
    });
  }
  return flags;
}
