import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const spesi = d.spesi || ({} as Partial<AssessmentData['spesi']>);
  const flags: FlaggedIssue[] = [];
  if (spesi.systolicBpUnder100 === 'yes') {
    flags.push({
      id: 'F-SPESI-SHOCK-001',
      category: 'haemodynamic-instability',
      priority: 'high',
      description:
        'Systolic BP < 100 mmHg in confirmed acute PE \u2014 screen immediately for massive/high-risk PE.',
      suggestedAction:
        'Assess for shock/RV failure and consider urgent systemic thrombolysis or PERT activation.'
    });
  }
  if (spesi.spo2Under90 === 'yes') {
    flags.push({
      id: 'F-SPESI-HYPOX-001',
      category: 'hypoxaemia',
      priority: 'high',
      description: 'Severe hypoxaemia (SpO2 < 90%) in acute PE.',
      suggestedAction:
        'Administer supplemental oxygen, admit for continuous monitoring, and assess RV strain.'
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
