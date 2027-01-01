import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  const heart: Partial<AssessmentData['heart']> = data?.heart || {};
  // Any raised troponin or significant ST deviation excludes early discharge,
  // whatever the total (HEART Pathway).
  const excludesLowRisk =
    heart.ecg === 'significant-st-deviation' ||
    heart.troponin === 'one-to-three-x-uln' ||
    heart.troponin === 'over-three-x-uln';
  const firedRules = [...ev.firedRules];
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 7) {
    riskBand = 'high-risk';
    recommendedAction =
      'High 6-week MACE risk (50\u201365%) \u2014 admit for early invasive cardiology strategy and acute coronary syndrome management.';
  } else if (ev.totalScore >= 4) {
    riskBand = 'moderate-risk';
    recommendedAction =
      'Moderate 6-week MACE risk (12\u201317%) \u2014 admit/observe for serial troponins, telemetry, and non-invasive or invasive ischaemia evaluation.';
  } else if (excludesLowRisk) {
    riskBand = 'moderate-risk';
    recommendedAction = `Raised troponin or significant ST-segment deviation — not eligible for early discharge despite a HEART total of ${ev.totalScore}: admit/observe for serial troponins, telemetry, and urgent senior review for acute coronary syndrome.`;
    firedRules.push({
      id: 'R-HEART-OVERRIDE',
      instrument: 'heart-score',
      points: 0,
      band: 'moderate-risk',
      category: 'low-risk-excluded',
      description: 'Raised troponin or significant ST-segment deviation excludes the low-risk band.'
    });
  } else if (complete) {
    riskBand = 'low-risk';
    recommendedAction =
      'Low 6-week MACE risk (0.9\u20131.7%) \u2014 candidate for early discharge with outpatient follow-up if serial troponin and clinical picture are reassuring.';
  }
  const score = !complete && riskBand === '' ? null : ev.totalScore;
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules,
    flaggedIssues
  };
}
