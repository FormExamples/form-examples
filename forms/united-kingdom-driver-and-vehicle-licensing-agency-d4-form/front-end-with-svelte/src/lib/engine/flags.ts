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
  if (d4.diabetesStatus === 'standard-not-met') {
    flags.push({
      id: 'F-D4-DIAB-001',
      category: 'other',
      priority: 'high',
      description:
        'Diabetes does not meet the Group 2 standard: severe hypoglycaemia in the last 12 months, reduced awareness, or a disqualifying complication.',
      suggestedAction: 'Advise no Group 2 driving and that the driver must notify DVLA.'
    });
  }
  if (d4.diabetesStatus === 'insulin-or-hypo-risk') {
    flags.push({
      id: 'F-D4-DIAB-002',
      category: 'other',
      priority: 'medium',
      description:
        'Insulin, sulfonylurea or glinide treatment: Group 2 licensing needs no severe hypoglycaemia in 12 months, full awareness, glucose monitoring and regular review.',
      suggestedAction: 'Advise the driver to notify DVLA and check the monitoring records.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
