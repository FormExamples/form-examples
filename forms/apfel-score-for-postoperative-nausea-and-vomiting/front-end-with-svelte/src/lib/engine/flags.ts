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
      id: 'F-APFEL-TIVA-001',
      category: 'multimodal-antiemetics-indicated',
      priority: 'high',
      description:
        'High PONV risk (Apfel 3\u20134; 61\u201379% incidence) \u2014 multimodal prophylaxis and TIVA strongly advised.',
      suggestedAction:
        'Prescribe >=3 antiemetic classes, minimize volatile anaesthetics/nitrous oxide, and ensure distinct-class rescue agent in PACU.'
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
