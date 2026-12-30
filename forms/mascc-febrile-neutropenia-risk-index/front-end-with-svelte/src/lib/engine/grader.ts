import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 21) {
    riskBand = 'low-risk-outpatient-eligible';
    recommendedAction =
      'Low-risk febrile neutropenia (MASCC >= 21; < 5% serious complications) \u2014 after initial assessment and first antibiotic dose, may be eligible for supervised oral/outpatient pathway per ESMO/IDSA/NICE CG151.';
  } else if (complete && ev.totalScore >= 15) {
    riskBand = 'high-risk-inpatient-iv-therapy';
    recommendedAction =
      'High-risk febrile neutropenia (MASCC 15\u201320) \u2014 admit for empirical inpatient IV broad-spectrum antipseudomonal antibiotics and close monitoring.';
  } else if (complete) {
    riskBand = 'very-high-risk-critical-care';
    recommendedAction =
      'Very high-risk febrile neutropenia (MASCC < 15) \u2014 immediate IV antipseudomonal antibiotics within 1 hour, fluid resuscitation, and early ICU/HDU outreach.';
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
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
