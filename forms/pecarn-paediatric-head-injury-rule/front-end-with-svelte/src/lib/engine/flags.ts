import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluatePecarn } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluatePecarn>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'high-risk-ct-recommended') {
    flags.push({
      id: 'F-PECARN-HIGH-001',
      category: 'paediatric-ct-recommended',
      priority: 'high',
      description:
        'PECARN high-risk predictor present (~4.3-4.4% risk of clinically important TBI).',
      suggestedAction:
        'Obtain urgent head CT and escalate to senior paediatric emergency / neurosurgery team.'
    });
  } else if (riskBand === 'intermediate-obs-or-ct') {
    flags.push({
      id: 'F-PECARN-INT-001',
      category: 'paediatric-obs-vs-ct',
      priority: 'medium',
      description: `PECARN intermediate-risk predictor(s) present (${ev.intCount} factor(s), ~0.9% ciTBI risk).`,
      suggestedAction:
        'Observe closely in ED (4-6 hours) vs CT based on multiple factors, worsening symptoms, age < 3 months, and parental preference.'
    });
  }
  if (ev.otherAgeSigns.length > 0) {
    flags.push({
      id: 'F-PECARN-AGE-001',
      category: 'other',
      priority: 'high',
      description: `Sign recorded that does not belong to the selected age group: ${ev.otherAgeSigns.join(', ')}.`,
      suggestedAction:
        'Check the age group and the finding; a skull-fracture sign needs senior review and consideration of head CT.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing PECARN item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction:
        'Complete all age-appropriate PECARN predictors before classifying as very low risk.'
    });
  }
  return flags;
}
