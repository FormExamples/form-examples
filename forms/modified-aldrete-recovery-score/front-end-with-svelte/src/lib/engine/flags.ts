import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const rec = d.rec || ({} as Partial<AssessmentData['rec']>);
  const flags: FlaggedIssue[] = [];
  if (
    rec.activity === '0' ||
    rec.respiration === '0' ||
    rec.circulation === '0' ||
    rec.consciousness === '0' ||
    rec.oxygenSaturation === '0'
  ) {
    flags.push({
      id: 'F-ALD-ZERO-001',
      category: 'zero-domain-bar',
      priority: 'high',
      description:
        'At least one Modified Aldrete physiological domain scored 0 \u2014 absolute bar to PACU discharge.',
      suggestedAction: 'Retain in PACU and escalate immediately to anaesthetist.'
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
