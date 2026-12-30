import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluateScore } from './rules.js';

export function detectFlaggedIssues(
  data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluateScore>,
  _riskBand: string
): FlaggedIssue[] {
  const d = data || {};
  const fourTs = d.fourTs || ({} as Partial<AssessmentData['fourTs']>);
  const flags: FlaggedIssue[] = [];
  if (ev.totalScore >= 4) {
    flags.push({
      id: 'F-4TS-STOP-HEP-001',
      category: 'stop-all-heparin',
      priority: 'high',
      description:
        'Intermediate or high 4Ts score (>=4) \u2014 do NOT delay discontinuing heparin while awaiting HIT assay.',
      suggestedAction:
        'Discontinue all unfractionated heparin, LMWH, and heparin flushes immediately and consult haematology.'
    });
  }
  if (fourTs.thrombosis === 'new-thrombosis-or-skin-necrosis') {
    flags.push({
      id: 'F-4TS-THROMB-001',
      category: 'hit-thrombosis',
      priority: 'high',
      description:
        'New thrombosis or heparin skin necrosis recorded \u2014 HITT carries high limb/life-threatening risk.',
      suggestedAction:
        'Initiate therapeutic-intensity non-heparin anticoagulation immediately and avoid platelet transfusion or warfarin loading.'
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
