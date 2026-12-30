import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    fena: number | null;
    feurea: number | null;
    onDiuretics: string;
    primaryPct: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.onDiuretics === 'yes') {
    flags.push({
      id: 'F-FENA-DIUR-001',
      category: 'diuretic-fena-caveat',
      priority: 'medium',
      description:
        'Patient has received loop/thiazide diuretics — FENa is unreliable (falsely elevated); interpretation switched automatically to FEUrea.',
      suggestedAction:
        'Use FEUrea (<=35% pre-renal vs >50% intrinsic ATN) alongside urine microscopy and renal ultrasound.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing AKI biochemistry input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide paired serum and spot urine sodium, creatinine, urea, and diuretic status.'
    });
  }
  return flags;
}
