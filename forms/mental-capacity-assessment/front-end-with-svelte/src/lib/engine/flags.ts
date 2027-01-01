import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateMca } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateMca>,
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.practicableStepsTaken === 'no') {
    flags.push({
      id: 'F-MCA-SUPPORT-001',
      category: 'support-principle-breach',
      priority: 'high',
      description:
        'Practicable steps to help the person decide have not yet been taken (MCA Principle 2).',
      suggestedAction:
        'Provide communication aids, interpreter, timing adjustment, or simplified information before concluding lack of capacity.'
    });
  }
  if (
    ev.failedFunctional > 0 &&
    (ev.impairmentPresent === 'no' || ev.causativeNexus === 'no') &&
    ev.practicableStepsTaken !== 'no'
  ) {
    flags.push({
      id: 'F-MCA-NEXUS-001',
      category: 'other',
      priority: 'high',
      description:
        'Unable to decide on the functional test, without an established link to an impairment of the mind or brain.',
      suggestedAction:
        'Review the diagnostic stage, consider coercion or undue influence, and seek safeguarding or legal advice before acting on the decision.'
    });
  }
  if (riskBand === 'lacks-capacity') {
    flags.push({
      id: 'F-MCA-BEST-INT-001',
      category: 'best-interests-required',
      priority: 'high',
      description:
        'Person assessed as lacking capacity for this specific decision — MCA s.4 best-interests process applies.',
      suggestedAction:
        'Document wishes/feelings, consult relevant others, check for valid ADRT/LPA, and choose the least restrictive option.'
    });
  }
  if (riskBand === 'lacks-capacity' && ev.validLpaOrAdrt === 'yes') {
    flags.push({
      id: 'F-MCA-LPA-ADRT-001',
      category: 'lpa-or-adrt-present',
      priority: 'high',
      description:
        'Relevant Lasting Power of Attorney (Health & Welfare) or Advance Decision to Refuse Treatment recorded.',
      suggestedAction:
        'Verify registration/validity immediately before making a best-interests decision.'
    });
  }
  if (riskBand === 'lacks-capacity' && ev.imcaRequired === 'yes') {
    flags.push({
      id: 'F-MCA-IMCA-001',
      category: 'imca-referral-required',
      priority: 'medium',
      description:
        'Unbefriended person facing serious medical treatment or long-term accommodation change — IMCA duty applies.',
      suggestedAction:
        'Instruct an Independent Mental Capacity Advocate (IMCA) before proceeding unless emergency.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing MCA assessment item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete both statutory stages and record supporting rationale.'
    });
  }
  return flags;
}
