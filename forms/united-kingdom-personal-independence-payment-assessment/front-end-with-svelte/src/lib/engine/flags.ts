import type { AssessmentData, FlaggedIssue } from './types.js';
import type { evaluatePip } from './rules.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: ReturnType<typeof evaluatePip>,
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.mobilityRate === 'enhanced') {
    flags.push({
      id: 'F-PIP-MOB-ENH-001',
      category: 'enhanced-mobility-passport',
      priority: 'medium',
      description: `Enhanced Mobility threshold met (${ev.mobilityPoints} pts >= 12) — passported eligibility for Motability and Blue Badge.`,
      suggestedAction:
        'Advise claimant on Motability scheme, vehicle excise duty exemption, and automatic Blue Badge eligibility.'
    });
  }
  if (ev.dailyLivingRate === 'enhanced') {
    flags.push({
      id: 'F-PIP-DL-ENH-001',
      category: 'enhanced-daily-living',
      priority: 'medium',
      description: `Enhanced Daily Living threshold met (${ev.dailyLivingPoints} pts >= 12).`,
      suggestedAction:
        'Check associated entitlements (Carer Allowance for informal carer, disability premiums, Council Tax disregard).'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing PIP descriptor(s): ${ev.missingItems.join(', ')}.`,
      suggestedAction:
        'Score all 10 Daily Living and 2 Mobility activities using the reliably/safely/repeatedly/timely test (>50% of days).'
    });
  }
  return flags;
}
