import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const adl = d.adl || ({} as Partial<AssessmentData['adl']>);
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'total-dependency' || riskBand === 'severe-dependency') {
    flags.push({
      id: 'F-BARTHEL-DEP-001',
      category: 'high-care-dependency',
      priority: 'high',
      description:
        'Severe or total ADL dependency (Barthel <= 60) \u2014 substantial care and discharge-planning support required.',
      suggestedAction:
        'Initiate multidisciplinary OT/PT and social-care discharge assessment early.'
    });
  }
  if (adl.bowels === '0' || adl.bladder === '0') {
    flags.push({
      id: 'F-BARTHEL-CONT-001',
      category: 'incontinence-support',
      priority: 'medium',
      description:
        'Bowel or bladder incontinence recorded \u2014 increases skin-breakdown and falls risk.',
      suggestedAction: 'Perform continence assessment and pressure-ulcer prevention review.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
