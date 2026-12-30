import type { AssessmentData, GradingResult } from './types.js';

import { evaluateNavyBodyFat } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateNavyBodyFat(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.bfPct !== null && complete) {
    const lowFloor = ev.sex === 'male' ? 5 : 13;
    const highCut = ev.sex === 'male' ? 25 : 32;
    if (ev.bfPct < lowFloor) {
      riskBand = 'below-essential-fat-floor';
      recommendedAction = `Very low body fat (${ev.bfPct}% < ${lowFloor}% essential-fat floor) — evaluate energy availability (RED-S) and nutritional adequacy.`;
    } else if (ev.bfPct >= highCut) {
      riskBand = 'elevated-body-fat-obesity-range';
      recommendedAction = `Elevated body fat (${ev.bfPct}% >= ${highCut}% ACE threshold) — combine with Waist-to-Height Ratio and cardiometabolic risk screen.`;
    } else {
      riskBand = 'healthy-fitness-range';
      recommendedAction = `Healthy / fitness body fat range (${ev.bfPct}% for ${ev.sex}) — maintain resistance training, aerobic activity, and balanced nutrition.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.bfPct,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
