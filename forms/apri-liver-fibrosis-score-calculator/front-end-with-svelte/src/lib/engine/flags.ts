import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { apri: number | null; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.apri !== null && ev.apri >= 1.5) {
    flags.push({
      id: 'F-APRI-CIRR-001',
      category: 'advanced-fibrosis-cirrhosis-alert',
      priority: 'high',
      description: `APRI ${ev.apri} (>= 1.5) indicates high probability of significant fibrosis / cirrhosis (WHO >= 2.0 cirrhosis cutoff).`,
      suggestedAction:
        'Refer to hepatology for transient elastography (FibroScan), antiviral therapy assessment, and HCC/variceal surveillance if cirrhosis confirmed.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing APRI input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide serum AST (U/L), lab AST ULN (U/L), and platelets (×10^9/L).'
    });
  }
  return flags;
}
