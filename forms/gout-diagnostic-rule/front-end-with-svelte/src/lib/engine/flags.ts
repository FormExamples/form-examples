import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  // A red joint may be septic whatever the gout probability (NICE NG219 1.1.3).
  if (ev.totalScore >= 4.5 || data?.gout?.jointRedness === 'yes') {
    flags.push({
      id: 'F-GOUT-SEP-001',
      category: 'septic-arthritis-caveat',
      priority: 'medium',
      description:
        'Clinical gout rule cannot exclude concomitant septic arthritis in an acutely hot, swollen joint.',
      suggestedAction:
        'Perform urgent joint aspiration for Gram stain and culture whenever fever, immunosuppression, prosthetic joint, or systemic sepsis is suspected.'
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
