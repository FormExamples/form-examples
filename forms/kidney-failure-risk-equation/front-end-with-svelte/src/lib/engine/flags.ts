import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateKfre } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateKfre>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.uacrHigh) {
    flags.push({
      id: 'F-KFRE-ACR70-001',
      category: 'nephrology-referral-indicated',
      priority: 'high',
      description: `Urine ACR ${ev.uacr} mg/mmol (>=70) meets a NICE NG203 nephrology referral criterion.`,
      suggestedAction:
        'Refer to nephrology unless known to be caused by diabetes and already appropriately treated; check for haematuria and review RAAS blockade and SGLT2 inhibitor.'
    });
  }
  if (ev.risk5yrPct !== null && ev.risk5yrPct >= 5.0) {
    flags.push({
      id: 'F-KFRE-NEPH-001',
      category: 'nephrology-referral-indicated',
      priority: 'high',
      description: `5-year KFRE risk ${ev.risk5yrPct}% (>=5%) meets NICE NG203 threshold for nephrology referral.`,
      suggestedAction:
        'Refer to nephrology, optimize RAAS blockade and SGLT2 inhibitor, and manage BP/cardiovascular risk.'
    });
  }
  if (ev.risk2yrPct !== null && ev.risk2yrPct >= 20.0) {
    flags.push({
      id: 'F-KFRE-KRT-001',
      category: 'krt-planning-indicated',
      priority: 'high',
      description: `2-year kidney failure risk ${ev.risk2yrPct}% (>=20%) — high likelihood of needing KRT within 2 years.`,
      suggestedAction:
        'Arrange multidisciplinary low-clearance clinic referral for transplant evaluation, dialysis modality education, and access planning.'
    });
  }
  if (ev.egfr !== null && ev.egfr !== undefined && ev.egfr >= 60) {
    flags.push({
      id: 'F-KFRE-EGFR60-001',
      category: 'outside-validated-range',
      priority: 'medium',
      description:
        'eGFR >= 60 mL/min/1.73m2 — KFRE is validated primarily for CKD stages 3–5 (eGFR < 60).',
      suggestedAction:
        'Interpret KFRE cautiously when eGFR >= 60 and base management on uACR, haematuria, and KDIGO staging.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing KFRE input(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction:
        'Provide age, sex, eGFR, and urine ACR to calculate 2-year and 5-year KFRE risk.'
    });
  }
  return flags;
}
