import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const sb = d.sb || ({} as Partial<AssessmentData['sb']>);
  const flags: FlaggedIssue[] = [];
  if (
    ev.totalScore >= 5 ||
    ((sb.snoring === 'yes' ? 1 : 0) +
      (sb.tired === 'yes' ? 1 : 0) +
      (sb.observedApnoea === 'yes' ? 1 : 0) +
      (sb.bloodPressure === 'yes' ? 1 : 0) >=
      2 &&
      (sb.bmiOver35 === 'yes' || sb.neckOver40 === 'yes' || sb.maleGender === 'yes'))
  ) {
    flags.push({
      id: 'F-SB-CHUNG-001',
      category: 'perioperative-osa-precaution',
      priority: 'high',
      description:
        'Meets Chung high-risk OSA criteria (STOP-BANG >= 5, or >= 2 STOP items plus BMI > 35, neck > 40 cm, or male sex).',
      suggestedAction:
        'Flag for anaesthesiology OSA protocol (continuous postoperative pulse oximetry, opioid-sparing analgesia, CPAP readiness).'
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
