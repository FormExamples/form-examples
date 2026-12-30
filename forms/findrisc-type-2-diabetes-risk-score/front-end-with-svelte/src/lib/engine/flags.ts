import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const findrisc = d.findrisc || ({} as Partial<AssessmentData['findrisc']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 15) {
    flags.push({
      id: 'F-FIN-HBA1C-001',
      category: 'hba1c-testing-indicated',
      priority: 'high',
      description: 'FINDRISC >= 15 indicates high or very high 10-year risk of type 2 diabetes.',
      suggestedAction:
        'Order HbA1c (or fasting glucose) to exclude undiagnosed T2DM/NDH and offer referral to structured diabetes prevention.'
    });
  }
  if (findrisc.historyHighGlucose === 'yes') {
    flags.push({
      id: 'F-FIN-PRIOR-GLU-001',
      category: 'prior-hyperglycaemia',
      priority: 'medium',
      description:
        'History of elevated blood glucose or gestational diabetes \u2014 annual HbA1c monitoring advised.',
      suggestedAction: 'Ensure annual HbA1c recall per NICE PH38 / NG3.'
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
