import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'unfavourable-ripening-needed') {
    flags.push({
      id: 'F-BISHOP-UNFAV-001',
      category: 'cervical-ripening-indicated',
      priority: 'medium',
      description:
        'Unfavourable cervix (Bishop <= 6) \u2014 direct oxytocin induction carries increased risk of failed induction.',
      suggestedAction:
        'Offer cervical ripening per NICE NG207 (score 6 or less): dinoprostone or low-dose oral misoprostol, or a mechanical method if unsuitable; review uterine-scar status.'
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
