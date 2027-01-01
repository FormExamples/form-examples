import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const ciwa = d.ciwa || ({} as Partial<AssessmentData['ciwa']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 20 || ciwa.orientation === '4') {
    flags.push({
      id: 'F-CIWA-DT-001',
      category: 'delirium-tremens-risk',
      priority: 'high',
      description:
        'Severe alcohol withdrawal (>=20) or severe disorientation \u2014 high risk of delirium tremens and withdrawal seizures.',
      suggestedAction:
        'Escalate urgently to senior doctor, give symptom-triggered benzodiazepines and IV thiamine, and monitor airway/vitals.'
    });
  }
  if (
    Number(ciwa.tactileDisturbances) >= 4 ||
    Number(ciwa.auditoryDisturbances) >= 4 ||
    Number(ciwa.visualDisturbances) >= 4
  ) {
    flags.push({
      id: 'F-CIWA-HALLUC-001',
      category: 'perceptual-disturbance',
      priority: 'medium',
      description: 'Tactile, auditory or visual hallucinations recorded (rated 4 or more).',
      suggestedAction:
        'Ensure safe low-stimulation environment, nurse observation, and prompt pharmacotherapy.'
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
