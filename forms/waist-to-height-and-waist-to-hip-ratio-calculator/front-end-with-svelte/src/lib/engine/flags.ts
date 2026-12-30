import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    whtr: number | null;
    whr: number | null;
    sex: string;
    whrHigh: boolean;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.whrHigh) {
    flags.push({
      id: 'F-WHR-WHO-001',
      category: 'who-abdominal-obesity',
      priority: 'medium',
      description: `WHO Waist-to-Hip Ratio (${ev.whr}) meets abdominal obesity threshold (>= 0.90 men / >= 0.85 women).`,
      suggestedAction:
        'Screen for cardiometabolic comorbidities (BP, HbA1c, lipid panel, MASLD) and discuss sustainable lifestyle interventions.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing measurement(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide waist (cm), hip (cm), height (cm), and biological sex.'
    });
  }
  return flags;
}
