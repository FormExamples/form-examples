import type { AssessmentData, GradingResult } from './types.js';

import { evaluateKarvonen } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateKarvonen(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  // ACSM (Garber 2011) %HRR: light 30-39, moderate 40-59, vigorous 60-89,
  // near-maximal 90 and above.
  if (ev.contradiction) {
    recommendedAction = `${ev.contradiction}: no target heart rate is given. Check the entries and arrange clinical review before any exercise prescription.`;
  } else if (ev.targetHr !== null && ev.intensityPct !== null && complete) {
    if (ev.intensityPct >= 60) {
      riskBand = 'vigorous-anaerobic-zone';
      recommendedAction = `${ev.intensityPct >= 90 ? 'Near-maximal' : 'Vigorous-intensity'} target HR = ${ev.targetHr} bpm (${ev.intensityPct}% HRR; Max HR ${ev.maxHr}) — appropriate only for conditioned individuals without unstable cardiac disease.`;
    } else if (ev.intensityPct >= 40) {
      riskBand = 'moderate-aerobic-zone';
      recommendedAction = `Moderate-intensity aerobic target HR = ${ev.targetHr} bpm (${ev.intensityPct}% HRR; Max HR ${ev.maxHr}) — within the ACSM moderate range (40–59% HRR).`;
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
