import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 3) {
    flags.push({
      id: 'F-380F-GINA-001',
      category: 'gina-privacy-reminder',
      priority: 'low',
      description:
        'US Genetic Information Nondiscrimination Act (GINA) safe-harbour reminder for family medical certifications.',
      suggestedAction:
        'Do not include genetic test results or unnecessary family medical history beyond what supports WH-380-F care certification.'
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
