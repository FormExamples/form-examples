import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const d4 = d.d4 || ({} as Partial<AssessmentData['d4']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 3) {
    flags.push({
      id: 'F-D4-UNFIT-001',
      category: 'group2-standard-not-met',
      priority: 'high',
      description: 'One or more mandatory Group 2 (lorry/bus) medical standards not met.',
      suggestedAction:
        'Inform applicant, document medical advice regarding Group 2 driving, and submit full clinical details on D4 to DVLA.'
    });
  }
  if (d4.sleepApnoeaControlled === 'no') {
    flags.push({
      id: 'F-D4-SLEEP-001',
      category: 'excessive-sleepiness-bar',
      priority: 'high',
      description:
        'Suspected or untreated OSA / excessive daytime sleepiness \u2014 immediate cessation of driving required until controlled.',
      suggestedAction:
        'Refer urgently to sleep clinic and advise driver not to drive until specialist confirms symptom control and CPAP compliance.'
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
