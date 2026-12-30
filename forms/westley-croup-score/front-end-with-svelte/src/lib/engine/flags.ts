import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const croup = d.croup || ({} as Partial<AssessmentData['croup']>);
  const flags: FlaggedIssue[] = [];
  if (
    ev.totalScore >= 6 ||
    (croup.cyanosis !== '0' && croup.cyanosis !== '') ||
    croup.consciousness === '5'
  ) {
    flags.push({
      id: 'F-WC-AIRWAY-001',
      category: 'critical-upper-airway',
      priority: 'high',
      description:
        'Severe croup, cyanosis, or altered consciousness \u2014 high risk of acute paediatric upper airway obstruction.',
      suggestedAction:
        'Minimize child distress (avoid throat examination), give nebulized adrenaline + dexamethasone, and summon senior paediatric/anaesthetic team immediately.'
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
