import type { AssessmentData, GradingResult } from './types.js';

import { evaluateCentralAdiposity } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateCentralAdiposity(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';

  if (ev.whtr !== null && ev.whtrExact !== null) {
    if (ev.whtrExact >= 0.6) {
      riskBand = 'high-central-adiposity';
      recommendedAction = `High central adiposity (WHtR ${ev.whtr} >= 0.60; NICE NG246) — high risk of type 2 diabetes, hypertension, and CVD; offer structured weight-management and cardiometabolic screening.`;
    } else if (ev.whtrExact >= 0.5) {
      riskBand = 'increased-central-adiposity';
      recommendedAction = `Increased central adiposity (WHtR ${ev.whtr} 0.50–0.59; NICE NG246) — advise keeping waist circumference below half of height and check BP/lipids/HbA1c.`;
    } else if (complete) {
      riskBand = 'healthy-central-adiposity';
      recommendedAction = `Healthy central adiposity (WHtR ${ev.whtr} < 0.50; waist under half of height) — maintain healthy diet and regular physical activity.`;
    }
  }

  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score: ev.whtr,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
