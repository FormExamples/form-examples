import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    productMmol2: number | null;
    productMg2: number | null;
    caMmol: number | null;
    po4Mmol: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'high-vascular-calcification-risk') {
    flags.push({
      id: 'F-MBD-CALC-001',
      category: 'vascular-calcification-risk',
      priority: 'high',
      description: `Elevated Ca × PO4 product (${ev.productMmol2} mmol²/L² / ${ev.productMg2} mg²/dL² > 4.4 / 55) — high risk of metastatic vascular calcification and calciphylaxis.`,
      suggestedAction:
        'Avoid calcium-based phosphate binders and high-dose active vitamin D; optimize dietary phosphate restriction, non-calcium binders, and dialysis adequacy.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing CKD-MBD input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide corrected calcium (mmol/L) and serum phosphate (mmol/L).'
    });
  }
  return flags;
}
