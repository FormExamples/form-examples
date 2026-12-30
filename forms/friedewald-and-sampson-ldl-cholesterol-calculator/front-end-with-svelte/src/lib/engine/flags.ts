import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    ldlMmol: number | null;
    nonHdlMmol: number | null;
    tgMmol: number | null;
    methodUsed: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.tgMmol !== null && ev.tgMmol >= 4.5) {
    flags.push({
      id: 'F-LIP-TG-001',
      category: 'hypertriglyceridaemia-sampson-switch',
      priority: 'high',
      description: `Triglycerides ${ev.tgMmol} mmol/L (>= 4.5 mmol/L / 400 mg/dL) — Friedewald formula is invalid; switched to NIH Sampson 2020 equation (check pancreatitis risk if TG >= 10 mmol/L).`,
      suggestedAction:
        'Use Non-HDL-C and ApoB alongside Sampson LDL-C; evaluate secondary hypertriglyceridaemia (diabetes, alcohol, hypothyroidism).'
    });
  }
  if (ev.ldlMmol !== null && ev.ldlMmol >= 4.9) {
    flags.push({
      id: 'F-LIP-FH-001',
      category: 'familial-hypercholesterolaemia-screen',
      priority: 'high',
      description: `Severe LDL-C elevation (${ev.ldlMmol} >= 4.9 mmol/L / 190 mg/dL) — screen for Familial Hypercholesterolaemia (NICE CG71 Simon Broome / Dutch Lipid Clinic criteria).`,
      suggestedAction:
        'Assess family history of premature CVD, tendon xanthomata, and refer to specialist lipid clinic for FH assessment.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing lipid panel input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide Total Cholesterol, HDL-C, and Triglycerides (mmol/L).'
    });
  }
  return flags;
}
