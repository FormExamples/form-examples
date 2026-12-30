import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    avgSbp: number | null;
    avgDbp: number | null;
    maxSbp: number | null;
    maxDbp: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'severe-hypertension-same-day-review') {
    flags.push({
      id: 'F-HBPM-CRISIS-001',
      category: 'severe-hypertension-emergency',
      priority: 'high',
      description: `Severe hypertension detected (mean or peak >= 180/120 mmHg) — same-day clinical assessment for accelerated/malignant hypertension (NICE NG136).`,
      suggestedAction:
        'Assess immediately for retinal haemorrhage/papilloedema, chest pain, neurology, heart failure, or AKI; refer same-day to hospital if end-organ symptoms present.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing HBPM diary input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Complete at least Days 2–5 seated home BP readings (Day 1 automatically excluded per NICE NG136).'
    });
  }
  return flags;
}
