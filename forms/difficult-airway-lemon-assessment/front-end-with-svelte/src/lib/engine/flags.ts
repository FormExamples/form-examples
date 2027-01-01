import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const airway = d.airway || ({} as Partial<AssessmentData['airway']>);
  const flags: FlaggedIssue[] = [];
  if (airway.obstructionObesity === 'airway-obstruction') {
    flags.push({
      id: 'F-LEM-OBST-001',
      category: 'airway-obstruction-alert',
      priority: 'high',
      description:
        "Active upper airway obstruction / stridor / haematoma \u2014 high risk of can't-intubate-can't-oxygenate (CICO).",
      suggestedAction:
        'Call senior anaesthesia and ENT immediately; consider awake intubation and double-setup FONA.'
    });
  }
  if (airway?.obstructionObesity === 'obesity-only') {
    flags.push({
      id: 'F-LEM-OBESITY-001',
      category: 'other',
      priority: 'medium',
      description:
        'Severe obesity (BMI over 40): anticipate difficult ventilation and laryngoscopy; it is not a scored LEMON item.',
      suggestedAction: 'Ramp the patient, pre-oxygenate well and have rescue equipment ready.'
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
