import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateFib4 } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateFib4>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'high-risk-fibrosis') {
    flags.push({
      id: 'F-FIB4-HIGH-001',
      category: 'advanced-fibrosis-risk',
      priority: 'high',
      description: `FIB-4 = ${ev.fib4} (> 2.67) — high risk of advanced hepatic fibrosis or cirrhosis.`,
      suggestedAction:
        'Refer to hepatology for transient elastography (FibroScan), cirrhosis/HCC surveillance assessment, and aetiology work-up.'
    });
  } else if (riskBand === 'indeterminate') {
    flags.push({
      id: 'F-FIB4-INDET-001',
      category: 'second-tier-testing-needed',
      priority: 'medium',
      description: `FIB-4 = ${ev.fib4} falls in the indeterminate zone (${ev.lowCutoff}–2.67).`,
      suggestedAction:
        'Order Enhanced Liver Fibrosis (ELF) blood test or transient elastography (FibroScan) per BSG/NICE NG49.'
    });
  }
  if (ev.age !== null && ev.age !== undefined && ev.age < 35) {
    flags.push({
      id: 'F-FIB4-AGE-001',
      category: 'age-interpretation-caveat',
      priority: 'low',
      description: 'Patient age < 35 years — FIB-4 has lower diagnostic accuracy in young adults.',
      suggestedAction:
        'Do not rely on FIB-4 alone in adults under 35; correlate with clinical picture and alternative fibrosis testing.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing FIB-4 input(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Provide valid positive values for age, AST, ALT, and platelets.'
    });
  }
  return flags;
}
