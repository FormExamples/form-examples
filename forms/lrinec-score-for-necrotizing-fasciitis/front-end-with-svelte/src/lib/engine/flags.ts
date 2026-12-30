import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const lab = d.lab || ({} as Partial<AssessmentData['lab']>);
  const flags: FlaggedIssue[] = [];
  if (lab.painOutOfProportion === 'yes') {
    flags.push({
      id: 'F-LRINEC-CLIN-001',
      category: 'clinical-override-alert',
      priority: 'high',
      description:
        'Clinical red flag present (pain out of proportion / crepitus / bullae / shock) \u2014 OVERRIDES any low LRINEC score.',
      suggestedAction:
        'Summon emergency surgeon immediately for operative exploration regardless of LRINEC score.'
    });
  }
  if (ev.totalScore >= 6) {
    flags.push({
      id: 'F-LRINEC-SURG-001',
      category: 'urgent-surgical-escalation',
      priority: 'high',
      description:
        'LRINEC >= 6 warrants immediate surgical consultation for possible necrotizing soft-tissue infection.',
      suggestedAction:
        'Administer broad-spectrum IV antibiotics plus anti-toxin agent (e.g. clindamycin/linezolid) and notify surgical team immediately.'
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
