import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const dols = d.dols || ({} as Partial<AssessmentData['dols']>);
  const flags: FlaggedIssue[] = [];
  if (
    dols.lacksCapacityForCare === 'yes' &&
    dols.continuousSupervision === 'yes' &&
    dols.notFreeToLeave === 'yes' &&
    dols.alreadyDeprivedUrgent === 'yes'
  ) {
    flags.push({
      id: 'F-DOLS-7DAY-001',
      category: 'seven-day-statutory-clock',
      priority: 'high',
      description:
        'Urgent DoLS Authorization expires automatically after 7 calendar days (extendable once by Supervisory Body up to 7 more days).',
      suggestedAction:
        'Notify Supervisory Body immediately and track 7-day expiry clock on ward safeguarding board.'
    });
  }
  if (
    dols.lacksCapacityForCare === 'no' &&
    (dols.continuousSupervision === 'yes' || dols.notFreeToLeave === 'yes')
  ) {
    flags.push({
      id: 'F-DOLS-CAP-001',
      category: 'unlawful-restriction-warning',
      priority: 'high',
      description:
        'Restrictions reported on an adult who HAS capacity \u2014 DoLS applies ONLY where capacity is lacking.',
      suggestedAction:
        'Remove unauthorized restrictions immediately or consult legal/Mental Health Act team if applicable.'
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
