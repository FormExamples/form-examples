import type { AssessmentData, GradingResult } from './types.js';

import { evaluateKarvonen } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateKarvonen(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.targetHr !== null && ev.intensityPct !== null && complete) {
    if (ev.intensityPct >= 80) {
      riskBand = 'vigorous-anaerobic-zone';
      recommendedAction = `Vigorous / threshold zone target HR = ${ev.targetHr} bpm (${ev.intensityPct}% HRR; Max HR ${ev.maxHr}) — appropriate for conditioned individuals without unstable cardiac disease.`;
    } else if (ev.intensityPct >= 60) {
      riskBand = 'moderate-aerobic-zone';
      recommendedAction = `Moderate-to-aerobic endurance target HR = ${ev.targetHr} bpm (${ev.intensityPct}% HRR; Max HR ${ev.maxHr}) — aligns with WHO/AHA cardiovascular fitness guidelines.`;
    } else {
      riskBand = 'light-recovery-rehab-zone';
      recommendedAction = `Light / early cardiac-rehab target HR = ${ev.targetHr} bpm (${ev.intensityPct}% HRR; Max HR ${ev.maxHr}) — ideal for deconditioned or early-recovery training.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.targetHr,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
