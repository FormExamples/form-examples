import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const wound = d.wound || ({} as Partial<AssessmentData['wound']>);
  const flags: FlaggedIssue[] = [];
  if (
    wound.npiapStage === 'category-3' ||
    wound.npiapStage === 'category-4' ||
    wound.npiapStage === 'unstageable' ||
    wound.npiapStage === 'dtpi'
  ) {
    flags.push({
      id: 'F-PUSH-CAT34-001',
      category: 'reportable-pressure-injury',
      priority: 'high',
      description:
        'Category 3, Category 4, Unstageable, or Deep Tissue Pressure Injury (DTPI) \u2014 requires Tissue Viability escalation and formal clinical incident / safeguarding screen.',
      suggestedAction:
        'Submit patient safety incident report (PSIRF/Datix), photograph wound with consent, and refer to Tissue Viability.'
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
