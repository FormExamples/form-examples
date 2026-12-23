import type { AssessmentData, Decision, FiredCriterion, GradingResult } from './types';
import { ottawaRules } from './ottawa-knee-rules';
import { detectFlaggedIssues } from './flagged-issues';

/** The unanswered criterion findings, in wizard order. */
export function missingCriterionInputs(data: AssessmentData): string[] {
  const missing: string[] = [];
  if (data.age.ageYears === null) missing.push('age in years');
  if (data.tenderness.patellarTenderness === '') missing.push('patellar tenderness');
  if (data.tenderness.otherBonyTenderness === '') missing.push('other bony tenderness');
  if (data.tenderness.fibularHeadTenderness === '') missing.push('fibular head tenderness');
  if (data.flexion.unableToFlex90 === '') missing.push('ability to flex the knee to 90 degrees');
  if (data.weightBearing.unableToBearWeight === '') missing.push('ability to bear weight');
  return missing;
}

/**
 * Pure function: compute the full Ottawa Knee Rule grade for the supplied data.
 *
 * Algorithm (spec §4) — DECISION RULE, not a score. Each criterion is true
 * (present), false (absent), or null (not answered):
 *   ageCriterion              = ageYears >= 55
 *   isolatedPatellarCriterion = patellarTenderness AND NOT otherBonyTenderness
 *   fibularHeadCriterion      = fibularHeadTenderness
 *   flexionCriterion          = unableToFlex90
 *   weightBearingCriterion    = unableToBearWeight
 *
 *   xrayIndicated = true if any criterion is true, false if all five are
 *                   false, otherwise null
 *   decision      = 'xray-indicated' | 'xray-not-indicated' | '' (Incomplete)
 *
 * ANY-of, not additive: exactly one positive criterion produces the same
 * "X-ray indicated" decision as five. The rule is used to rule a fracture out,
 * so "not indicated" needs all five criteria to be known and absent.
 */
export function gradeOttawaKnee(data: AssessmentData): GradingResult {
  const state = (criterion: string): boolean | null =>
    ottawaRules.find((r) => r.criterion === criterion)?.evaluate(data) ?? null;

  const ageCriterion = state('age');
  const isolatedPatellarCriterion = state('isolated-patellar-tenderness');
  const fibularHeadCriterion = state('fibular-head-tenderness');
  const flexionCriterion = state('flexion');
  const weightBearingCriterion = state('weight-bearing');

  const all = [
    ageCriterion,
    isolatedPatellarCriterion,
    fibularHeadCriterion,
    flexionCriterion,
    weightBearingCriterion
  ];
  const xrayIndicated = all.includes(true) ? true : all.includes(null) ? null : false;
  const decision: Decision =
    xrayIndicated === null ? '' : xrayIndicated ? 'xray-indicated' : 'xray-not-indicated';

  // The criteria that fired, then the composite decision as an audit row
  // (mirrors the grade_rule table). A withheld decision has no row.
  const firedCriteria: FiredCriterion[] = ottawaRules
    .filter((r) => r.evaluate(data) === true)
    .map((r) => ({
      id: r.id,
      criterion: r.criterion,
      fired: true,
      category: r.category,
      description: r.description
    }));
  if (xrayIndicated !== null) {
    firedCriteria.push({
      id: 'R-DECISION-01',
      criterion: 'decision',
      fired: xrayIndicated,
      category: 'decision',
      description: xrayIndicated
        ? 'One or more criteria present — a knee radiograph is indicated (ANY-of)'
        : 'All five criteria absent — a knee radiograph is not indicated by the rule'
    });
  }

  const missingItems = missingCriterionInputs(data);

  return {
    ageCriterion,
    isolatedPatellarCriterion,
    fibularHeadCriterion,
    flexionCriterion,
    weightBearingCriterion,
    xrayIndicated,
    decision,
    missingItems,
    firedCriteria,
    flaggedIssues: detectFlaggedIssues(data, xrayIndicated, missingItems),
    timestamp: new Date().toISOString()
  };
}
