import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const ssi = d.ssi || ({} as Partial<AssessmentData['ssi']>);
  const flags: FlaggedIssue[] = [];
  const deep = ev.depth === 'deep-incisional' || ev.depth === 'organ-space';
  if (deep) {
    flags.push({
      id: 'F-SSI-DEEP-001',
      category: 'other',
      priority: 'high',
      description: 'Deep incisional or organ/space surgical site infection recorded.',
      suggestedAction: 'Arrange urgent surgical review and report to SSI surveillance.'
    });
  }
  if (ev.hasCriterion && (ev.depth === '' || ev.depth === 'none')) {
    flags.push({
      id: 'F-SSI-DEPTH-001',
      category: 'other',
      priority: 'high',
      description:
        ev.depth === 'none'
          ? 'Drainage or positive culture recorded for a wound described as clean.'
          : 'SSI criterion met but the depth is not recorded.',
      suggestedAction: 'Re-examine the wound, record the depth, and arrange surgical review.'
    });
  }
  if (ev.depth === 'superficial-only' && !ev.hasCriterion) {
    flags.push({
      id: 'F-SSI-SIGNS-001',
      category: 'other',
      priority: 'medium',
      description:
        'Superficial signs without purulent drainage or a positive culture. This form does not record a deliberately opened incision or a clinician diagnosis.',
      suggestedAction:
        'Ask a surgeon or physician to assess whether superficial incisional SSI criteria are met.'
    });
  }
  if (ssi.prostheticImplantPresent === 'yes' && (deep || ev.hasCriterion)) {
    flags.push({
      id: 'F-SSI-IMP-001',
      category: 'prosthetic-infection-alert',
      priority: 'high',
      description:
        'Suspected surgical site infection involving a prosthetic implant \u2014 high risk of deep periprosthetic infection.',
      suggestedAction:
        'Avoid blind oral antibiotics before surgical/microbiology sampling; arrange urgent consultant surgical review.'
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
