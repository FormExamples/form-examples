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
  if (ev.po4Mmol !== null && ev.po4Mmol < 0.8) {
    const severe = ev.po4Mmol < 0.32;
    flags.push({
      id: 'F-MBD-PHOS-LOW-001',
      category: 'other',
      priority: severe ? 'high' : 'medium',
      description: `${severe ? 'Severe hypophosphataemia' : 'Low serum phosphate'} (${ev.po4Mmol} mmol/L; reference 0.8–1.5).`,
      suggestedAction: severe
        ? 'Urgent medical review and phosphate replacement by local protocol; review phosphate binders.'
        : 'Review phosphate binders and nutrition, and recheck.'
    });
  }
  if (ev.caMmol !== null && (ev.caMmol > 3.5 || ev.caMmol < 1.9)) {
    flags.push({
      id: 'F-MBD-CA-SEVERE-001',
      category: 'other',
      priority: 'high',
      description: `${ev.caMmol > 3.5 ? 'Severe hypercalcaemia' : 'Severe hypocalcaemia'} (corrected calcium ${ev.caMmol} mmol/L).`,
      suggestedAction: 'Same-day medical review, ECG and treatment by local protocol.'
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
