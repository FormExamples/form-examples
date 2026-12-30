import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const bisap = d.bisap || ({} as Partial<AssessmentData['bisap']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 3) {
    flags.push({
      id: 'F-BISAP-ICU-001',
      category: 'critical-care-escalation',
      priority: 'high',
      description:
        'BISAP >= 3 predicts markedly elevated in-hospital mortality and persistent organ failure.',
      suggestedAction:
        'Request urgent critical-care (HDU/ICU) review and initiate strict fluid balance and organ-support monitoring.'
    });
  }
  if (bisap.impairedMentalStatus === 'yes') {
    flags.push({
      id: 'F-BISAP-AMS-001',
      category: 'impaired-mental-status',
      priority: 'high',
      description:
        'Impaired mental status in acute pancreatitis \u2014 evaluate for hypoperfusion, hypoxia, or metabolic encephalopathy.',
      suggestedAction:
        'Check arterial blood gas, glucose, electrolytes, and airway safety immediately.'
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
