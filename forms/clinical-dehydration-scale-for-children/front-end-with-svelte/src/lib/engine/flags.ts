import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const cds = d.cds || ({} as Partial<AssessmentData['cds']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 5 || cds.generalAppearance === '2') {
    flags.push({
      id: 'F-CDS-SHOCK-001',
      category: 'paediatric-rehydration-escalation',
      priority: 'high',
      description:
        'Moderate-to-severe paediatric dehydration or drowsy/limp appearance \u2014 evaluate immediately for hypovolaemic shock and hypoglycaemia.',
      suggestedAction:
        'Obtain bedside blood glucose, assess perfusion/CRT, and initiate IV fluid therapy per NICE CG84 / PALS.'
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
