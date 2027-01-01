import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const fep = d.fep || ({} as Partial<AssessmentData['fep']>);
  const flags: FlaggedIssue[] = [];
  if (
    fep.seizureHistory === 'first-unprovoked-under-6m' ||
    fep.seizureHistory === 'established-epilepsy-seizure-under-12m'
  ) {
    flags.push({
      id: 'F-FEP1-STOP-001',
      category: 'statutory-seizure-bar',
      priority: 'high',
      description:
        'Recent seizure triggers mandatory UK DVLA driving cessation (6 months first unprovoked; 12 months established epilepsy; 5\u201310 years Group 2).',
      suggestedAction:
        'Document clear verbal and written advice NOT to drive and provide DVLA FEP1 notification instructions.'
    });
  }
  if (fep.licenceGroup === 'group-2') {
    flags.push({
      id: 'F-FEP1-GRP2-001',
      category: 'group-2-ten-year-bar',
      priority: 'high',
      description:
        'Group 2 (lorry/bus) drivers require 5 years seizure-free off ASM (first seizure) or 10 years seizure-free off ASM (epilepsy).',
      suggestedAction:
        'Advise no Group 2 driving until DVLA confirms the seizure-free period off medication is met; twelve months is not enough. Submit DVLA FEP1V.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing scored item(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Complete all scored items and re-evaluate.'
    });
  }
  return flags;
}
