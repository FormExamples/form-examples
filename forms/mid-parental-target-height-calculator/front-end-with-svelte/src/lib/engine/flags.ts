import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    targetCm: number | null;
    lowCm: number | null;
    highCm: number | null;
    gapCm: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.targetCm !== null && (ev.targetCm < 150 || ev.targetCm > 195)) {
    flags.push({
      id: 'F-MPH-EXT-001',
      category: 'extreme-familial-stature',
      priority: 'medium',
      description: `Predicted genetic target height (${ev.targetCm} cm) lies at extreme familial stature — consider familial short/tall stature vs skeletal dysplasia or endocrine workup.`,
      suggestedAction:
        'Plot child height centile against mid-parental target range on UK-WHO / CDC growth chart and assess growth velocity & bone age.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing mid-parental height input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide measured mother height (cm), father height (cm), and child sex.'
    });
  }
  return flags;
}
