import type {
  AssessmentData,
  ContributingCategory,
  GradingResult,
  Nutrition,
  PointsFields,
  RiskBand
} from './types';
import { categoryDefs, chosenOptions, pointsFor, scoredOptions } from './waterlow-rules';
import { optionLabel, preventionActionLabel } from './utils';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Derive the risk band from the total Waterlow score (higher = worse):
 *   >= 20 very-high, >= 15 high, >= 10 at-risk, else low.
 */
export function bandForScore(score: number): RiskBand {
  if (score >= 20) return 'very-high';
  if (score >= 15) return 'high';
  if (score >= 10) return 'at-risk';
  return 'low';
}

/** Points and wording for the malnutrition screening section of the card. */
function gradeNutrition(nutrition: Nutrition): { points: number; text: string; complete: boolean } {
  const { recentWeightLoss, weightLossAmount, eatingPoorly } = nutrition;
  // The amount is asked only after a "yes", so a stale answer must not score.
  const amount = recentWeightLoss === 'yes' ? weightLossAmount : '';
  const parts: [string, string][] = [
    ['recentWeightLoss', recentWeightLoss],
    ['weightLossAmount', amount],
    ['eatingPoorly', eatingPoorly]
  ];
  const scored = parts.filter(([field, value]) => pointsFor(field, value) > 0);
  return {
    points: scored.reduce((sum, [field, value]) => sum + pointsFor(field, value), 0),
    text: scored.map(([field, value]) => optionLabel(field, value)).join('; '),
    complete:
      recentWeightLoss !== '' &&
      eatingPoorly !== '' &&
      (recentWeightLoss !== 'yes' || weightLossAmount !== '')
  };
}

/**
 * Pure function: add up the points of every category (spec §4), derive the risk
 * band, and build the contributing-categories breakdown. With a category blank
 * there is no total, and the low band is withheld.
 */
export function calculateWaterlowGrade(data: AssessmentData): GradingResult {
  const points: PointsFields = {
    buildPoints: 0,
    skinPoints: 0,
    sexPoints: 0,
    agePoints: 0,
    continencePoints: 0,
    mobilityPoints: 0,
    nutritionPoints: 0,
    tissueMalnutritionPoints: 0,
    neurologicalDeficitPoints: 0,
    majorSurgeryTraumaPoints: 0,
    medicationPoints: 0
  };
  const contributingCategories: ContributingCategory[] = [];
  const unansweredCategories: string[] = [];

  const nutrition = gradeNutrition(data.nutrition);
  points.nutritionPoints = nutrition.points;
  if (nutrition.points > 0) {
    contributingCategories.push({
      key: 'nutrition',
      label: 'Malnutrition screening',
      optionLabel: nutrition.text,
      points: nutrition.points
    });
  }
  if (!nutrition.complete) unansweredCategories.push('Malnutrition screening');

  for (const def of categoryDefs) {
    const value = (data[def.section] as unknown as Record<string, unknown>)[def.field];
    if (chosenOptions(value).length === 0) unansweredCategories.push(def.label);
    const scored = scoredOptions(def.map, value);
    const p = scored.reduce((sum, v) => sum + pointsFor(def.map, v), 0);
    points[def.pointsField] = p;
    if (p > 0) {
      contributingCategories.push({
        key: def.key,
        label: def.label,
        optionLabel: scored.map((v) => optionLabel(def.field, v)).join('; '),
        points: p
      });
    }
  }

  // Every category adds risk, so the answered ones give the lowest total still
  // possible. Its band is shown as "at least", unless it is "low", which is withheld.
  const answeredPoints = Object.values(points).reduce((sum, p) => sum + p, 0);
  const complete = unansweredCategories.length === 0;
  const lowestBand = bandForScore(answeredPoints);
  const provisional = !complete && lowestBand !== 'low';
  const riskBand: RiskBand = complete || provisional ? lowestBand : '';

  const result: GradingResult = {
    ...points,
    answeredPoints,
    waterlowScore: complete ? answeredPoints : null,
    riskBand,
    provisional,
    unansweredCategories,
    preventionAction: preventionActionLabel(riskBand),
    contributingCategories,
    flaggedIssues: [],
    timestamp: new Date().toISOString()
  };

  result.flaggedIssues = detectFlaggedIssues(data, result);
  return result;
}
