import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';
import { displayMme } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { totalMme: number | null; benzo: string; firedRules: FiredRule[]; missingItems: string[] },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.totalMme !== null && ev.totalMme >= 50) {
    flags.push({
      id: 'F-MME-NALOX-001',
      category: 'naloxone-and-overdose-review',
      priority: 'high',
      description: `Daily opioid exposure (${displayMme(ev.totalMme)} MME/day >= 50) — markedly increased respiratory depression and overdose risk (CDC 2022).`,
      suggestedAction:
        'Co-prescribe take-home naloxone, educate patient/carers, and evaluate multimodal non-opioid tapering plan (never use MME directly for opioid rotation without cross-tolerance reduction).'
    });
  }
  if (ev.benzo === 'yes' && ev.totalMme !== 0) {
    flags.push({
      id: 'F-MME-BENZO-001',
      category: 'sedative-co-prescription-alert',
      priority: 'high',
      description:
        'Concurrent benzodiazepine / CNS depressant with opioid therapy — FDA Boxed Warning for fatal respiratory depression.',
      suggestedAction:
        'Review urgent deprescribing/tapering of concurrent benzodiazepine and supply take-home naloxone.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing MME input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide opioid agent, 24-hour dose, and concurrent CNS depressant status.'
    });
  }
  return flags;
}
