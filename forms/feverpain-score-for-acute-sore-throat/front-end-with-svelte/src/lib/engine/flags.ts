import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 4) {
    flags.push({
      id: 'F-FP-ABX-001',
      category: 'antibiotic-stewardship',
      priority: 'medium',
      description:
        'High FeverPAIN score (4\u20135) \u2014 assess penicillin allergy and exclude red flags (quinsy, airway compromise, scarlet fever, sepsis) before prescribing.',
      suggestedAction:
        'Follow NICE NG84 first-line antimicrobial guidance (phenoxymethylpenicillin) if no red flags.'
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
