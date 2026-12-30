import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    correctedMgL: number | null;
    esrd: string;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'toxic-phenytoin') {
    flags.push({
      id: 'F-PHEN-TOX-001',
      category: 'phenytoin-toxicity-alert',
      priority: 'high',
      description: `Corrected phenytoin (${ev.correctedMgL} > 20 mg/L) is in the TOXIC range — assess for nystagmus, ataxia, dysarthria, lethargy, and arrhythmia.`,
      suggestedAction:
        'Hold next phenytoin dose(s), request direct FREE phenytoin level if available, and review nonlinear zero-order kinetics with pharmacy.'
    });
  }
  if (ev.esrd === 'yes') {
    flags.push({
      id: 'F-PHEN-FREE-001',
      category: 'free-level-recommended',
      priority: 'medium',
      description:
        'Severe renal failure (CrCl < 10 mL/min) alters phenytoin protein binding (0.1 × Albumin coefficient used).',
      suggestedAction:
        'Order direct serum FREE phenytoin level (target 1–2 mg/L) rather than relying solely on Winter-Tozer.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing phenytoin TDM input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide total phenytoin (mg/L), serum albumin (g/L), and CrCl < 10 status.'
    });
  }
  return flags;
}
