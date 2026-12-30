import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const bundle = d.bundle || ({} as Partial<AssessmentData['bundle']>);
  const flags: FlaggedIssue[] = [];
  if (bundle.ivAntibioticsGiven === 'pending-or-missed') {
    flags.push({
      id: 'F-SEP6-ABX-001',
      category: 'antibiotics-overdue',
      priority: 'high',
      description:
        'IV broad-spectrum antibiotics NOT yet administered \u2014 each hour of delay increases sepsis mortality.',
      suggestedAction:
        'Administer empiric broad-spectrum IV antibiotics immediately per local antimicrobial guideline.'
    });
  }
  if (bundle.lactateMeasured === 'pending-or-missed') {
    flags.push({
      id: 'F-SEP6-LACT-001',
      category: 'lactate-missing',
      priority: 'high',
      description:
        'Serum lactate not yet measured \u2014 occult septic shock / hypoperfusion cannot be excluded.',
      suggestedAction: 'Send urgent blood gas / venous lactate now and repeat if >= 2.0 mmol/L.'
    });
  }
  if (
    bundle.ivFluidsStarted === 'pending-or-missed' ||
    bundle.oxygenGiven === 'pending-or-missed'
  ) {
    flags.push({
      id: 'F-SEP6-SHOCK-001',
      category: 'septic-shock-escalation',
      priority: 'high',
      description: 'Oxygen or IV fluid resuscitation element pending/missed.',
      suggestedAction:
        'Assess airway/breathing/circulation immediately and consider critical-care (ICU) referral if refractory hypotension or lactate >= 4.'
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
