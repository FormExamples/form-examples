import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: { abpi: number | null; firedRules: FiredRule[]; missingItems: string[] },
  riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (riskBand === 'severe-pad-cli') {
    flags.push({
      id: 'F-ABPI-CLI-001',
      category: 'critical-limb-ischaemia',
      priority: 'high',
      description: `ABPI ${ev.abpi} (< 0.50) indicates severe peripheral arterial disease / critical limb-threatening ischaemia — DO NOT apply compression bandaging.`,
      suggestedAction:
        'Refer urgently to Vascular Surgery (same-day if rest pain or tissue loss) and withhold all compression therapy.'
    });
  }
  if (riskBand === 'non-compressible-calcified') {
    flags.push({
      id: 'F-ABPI-CALC-001',
      category: 'medial-arterial-calcification',
      priority: 'high',
      description: `ABPI ${ev.abpi} (> 1.30) indicates non-compressible calcified vessels (common in diabetes/CKD) — PAD is NOT excluded.`,
      suggestedAction:
        'Order Toe-Brachial Index (TBI) or arterial duplex ultrasound before applying compression or excluding PAD.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Doppler BP input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction:
        'Provide left brachial, right brachial, and highest ipsilateral ankle systolic pressures.'
    });
  }
  return flags;
}
