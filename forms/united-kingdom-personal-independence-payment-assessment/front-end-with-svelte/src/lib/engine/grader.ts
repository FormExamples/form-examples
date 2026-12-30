import type { AssessmentData, GradingResult } from './types.js';
import { evaluatePip } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluatePip(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.dailyLivingRate === 'enhanced' || ev.mobilityRate === 'enhanced') {
    riskBand = 'enhanced-award-indicated';
    recommendedAction = `Enhanced rate threshold met — Daily Living: ${ev.dailyLivingPoints} pts (${ev.dailyLivingRate}), Mobility: ${ev.mobilityPoints} pts (${ev.mobilityRate}).`;
  } else if (ev.dailyLivingRate === 'standard' || ev.mobilityRate === 'standard') {
    riskBand = 'standard-award-indicated';
    recommendedAction = `Standard rate threshold met — Daily Living: ${ev.dailyLivingPoints} pts (${ev.dailyLivingRate}), Mobility: ${ev.mobilityPoints} pts (${ev.mobilityRate}).`;
  } else if (complete) {
    riskBand = 'below-award-threshold';
    recommendedAction = `Below 8-point statutory threshold on both components (Daily Living: ${ev.dailyLivingPoints} pts, Mobility: ${ev.mobilityPoints} pts).`;
  }
  const score = !complete && riskBand === '' ? null : ev.totalPoints;
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    dailyLivingPoints: ev.dailyLivingPoints,
    mobilityPoints: ev.mobilityPoints,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
