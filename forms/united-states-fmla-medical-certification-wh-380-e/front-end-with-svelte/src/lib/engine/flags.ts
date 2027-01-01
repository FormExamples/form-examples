import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateFmla } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateFmla>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.providerSigned === 'no') {
    flags.push({
      id: 'F-FMLA-UNSIGNED-001',
      category: 'unsigned-certification',
      priority: 'high',
      description: 'Healthcare provider has not signed the WH-380-E certification.',
      suggestedAction:
        'Obtain healthcare provider signature, credentials, and date before submitting to employer.'
    });
  }
  if (ev.ginaGeneticInfoExcluded === 'no') {
    flags.push({
      id: 'F-FMLA-GINA-001',
      category: 'gina-compliance-warning',
      priority: 'high',
      description:
        'GINA safe-harbor warning: genetic information (including family medical history) must NOT be disclosed to employers.',
      suggestedAction:
        'Remove any genetic test or family medical history details per 29 CFR 1635.8(b)(1)(i)(B).'
    });
  }
  if (ev.leaveScheduleType === 'none' && ev.qualifyingCategories > 0) {
    flags.push({
      id: 'F-FMLA-NOLEAVE-001',
      category: 'other',
      priority: 'medium',
      description: 'A qualifying category is recorded but no leave is certified as needed.',
      suggestedAction:
        'Confirm with the healthcare provider whether continuous, intermittent or reduced-schedule leave is medically necessary.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing WH-380-E field(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction:
        'Complete all medical-fact, leave-schedule, and provider-signature items so the certification is sufficient.'
    });
  }
  return flags;
}
