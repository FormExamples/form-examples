import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const dvla = d.dvla || ({} as Partial<AssessmentData['dvla']>);
  const flags: FlaggedIssue[] = [];
  if (dvla.impairedHypoAwareness === 'yes' || dvla.severeHypoPast12Months === 'two-or-more-awake') {
    flags.push({
      id: 'F-DIAB1-STOP-001',
      category: 'statutory-driving-bar',
      priority: 'high',
      description:
        'Impaired hypoglycaemia awareness or >=2 waking severe hypos in 12 months \u2014 statutory bar to driving.',
      suggestedAction:
        'Advise patient immediately NOT to drive, document in medical record, and submit DVLA DIAB1 notification.'
    });
  }
  if (dvla.licenceGroup === 'group-2' && dvla.severeHypoPast12Months === 'one-episode') {
    flags.push({
      id: 'F-DIAB1-GRP2-001',
      category: 'group-2-strict-rule',
      priority: 'high',
      description:
        'Even ONE severe hypoglycaemia episode in 12 months disqualifies Group 2 (lorry/bus) driving.',
      suggestedAction: 'Advise immediate cessation of Group 2 driving and notify DVLA.'
    });
  }
  if (
    dvla.licenceGroup === 'group-1' &&
    dvla.insulinOrSulphonylurea === 'sulphonylurea' &&
    dvla.glucoseMonitoringCompliant === 'no'
  ) {
    flags.push({
      id: 'F-DIAB1-MON-001',
      category: 'other',
      priority: 'low',
      description:
        'Group 1 driver on a sulphonylurea or glinide is not testing glucose around driving (advisable, not a DVLA requirement).',
      suggestedAction: 'Advise glucose monitoring at times relevant to driving.'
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
