import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const heart = d.heart || ({} as Partial<AssessmentData['heart']>);
  const flags: FlaggedIssue[] = [];
  if (heart.ecg === 'significant-st-deviation') {
    flags.push({
      id: 'F-HEART-ST-001',
      category: 'significant-st-deviation',
      priority: 'high',
      description:
        'Significant ST-segment deviation on ECG \u2014 rule out STEMI/NSTEMI immediately.',
      suggestedAction:
        'Obtain immediate senior cardiology review and activate ACS / primary PCI pathway if STEMI criteria met.'
    });
  }
  if (heart.troponin === 'over-three-x-uln' || heart.troponin === 'one-to-three-x-uln') {
    flags.push({
      id: 'F-HEART-TROP-001',
      category: 'elevated-troponin',
      priority: 'high',
      description: 'Elevated cardiac troponin detected.',
      suggestedAction:
        'Repeat high-sensitivity troponin per local delta protocol and treat as suspected NSTEMI/myocardial injury.'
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
