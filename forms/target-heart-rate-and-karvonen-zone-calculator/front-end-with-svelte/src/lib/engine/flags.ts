import type { AssessmentData, FiredRule, FlaggedIssue } from './types.js';

export function detectFlaggedIssues(
  _data: Partial<AssessmentData>,
  ev: {
    targetHr: number | null;
    maxHr: number | null;
    hrr: number | null;
    restingHr: number | null;
    betaBlocker: string;
    intensityPct: number | null;
    firedRules: FiredRule[];
    missingItems: string[];
  },
  _riskBand: string
): FlaggedIssue[] {
  const flags: FlaggedIssue[] = [];
  if (ev.betaBlocker === 'yes') {
    flags.push({
      id: 'F-KARV-BB-001',
      category: 'beta-blocker-hr-blunting',
      priority: 'medium',
      description:
        'Patient takes beta-blocker or rate-limiting therapy — age-predicted Max HR overestimates true peak heart rate.',
      suggestedAction:
        'Guide cardiac rehab intensity using Borg RPE (11–14) and Talk Test alongside supervised exercise testing rather than predicted HR alone.'
    });
  }
  if (ev.restingHr !== null && ev.restingHr >= 100) {
    flags.push({
      id: 'F-KARV-TACH-001',
      category: 'resting-tachycardia',
      priority: 'high',
      description: `Resting tachycardia (${ev.restingHr} bpm >= 100 bpm) — medical evaluation needed before vigorous exercise prescription.`,
      suggestedAction:
        'Exclude arrhythmia, anaemia, infection, dehydration, or hyperthyroidism before clearing for aerobic training.'
    });
  }
  if (ev.missingItems.length > 0) {
    flags.push({
      id: 'F-INCOMPLETE-001',
      category: 'incomplete-assessment',
      priority: 'low',
      description: `Missing Karvonen input(s) (${ev.missingItems.length}): ${ev.missingItems.join(', ').slice(0, 420)}.`,
      suggestedAction: 'Provide age, resting HR, target % HRR, and beta-blocker status.'
    });
  }
  return flags;
}
