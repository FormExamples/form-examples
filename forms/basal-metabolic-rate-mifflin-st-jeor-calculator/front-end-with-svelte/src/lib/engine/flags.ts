import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    bmr: number | null;
    tdee: number | null;
    bmi: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.bmi !== null && ev.bmi < 18.5) {
    flags.push({
      id: 'F-BMR-REFEED-001',
      category: 'refeeding-risk-caveat',
      priority: 'high',
      description: `Underweight BMI (${ev.bmi} < 18.5 kg/m²) — screen for malnutrition and refeeding syndrome (NICE CG32) before prescribing full TDEE.`,
      suggestedAction:
        'If malnourished or prolonged poor intake, start feeding cautiously (10–20 kcal/kg/day) with thiamine and K+/PO4/Mg2+ monitoring.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing BMR/TDEE input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide age, weight, height, biological sex, and activity level.'
    });
  }
  return flags;
}
