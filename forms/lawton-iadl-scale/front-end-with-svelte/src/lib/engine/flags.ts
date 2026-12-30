import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const iadl = d.iadl || ({} as Partial<AssessmentData['iadl']>);
  const flags: FlaggedIssue[] = [];
  if (iadl.medications === 'dependent') {
    flags.push({
      id: 'F-LAWTON-MEDS-001',
      category: 'medication-management-risk',
      priority: 'high',
      description:
        'Unable to manage own medications independently \u2014 high risk of non-adherence or dosing error.',
      suggestedAction:
        'Review pharmacy compliance aid (MDS), carer supervision, or structured medication review.'
    });
  }
  if (iadl.finances === 'dependent') {
    flags.push({
      id: 'F-LAWTON-FIN-001',
      category: 'financial-vulnerability',
      priority: 'medium',
      description:
        'Unable to handle finances independently \u2014 screen for financial vulnerability and check Financial LPA.',
      suggestedAction:
        'Discuss trusted family support, appointeeship, or Financial Lasting Power of Attorney.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
