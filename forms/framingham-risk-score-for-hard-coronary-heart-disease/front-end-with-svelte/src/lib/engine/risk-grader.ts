import type { AssessmentData, FiredRule, RiskCategory } from './types';
import { allRules } from './risk-rules';
import { calculateFraminghamRisk, lowestPossibleRisk, missingItems } from './utils';

/** What `calculateRisk` works out, before flags and a timestamp are added. */
export interface RiskResult {
  riskCategory: RiskCategory;
  provisional: boolean;
  tenYearRiskPercent: number | null;
  missingItems: string[];
  firedRules: FiredRule[];
}

function categoryFor(percent: number): RiskCategory {
  if (percent < 10.0) return 'low';
  if (percent < 20.0) return 'intermediate';
  return 'high';
}

/**
 * While an item is unanswered there is no percentage. The category is then the
 * lowest one still possible: withheld ('') if that is low, otherwise shown as
 * provisional, because the answers so far already reach it.
 */
export function calculateRisk(data: AssessmentData): RiskResult {
  const exact = calculateFraminghamRisk(data);
  const percent = Math.round((exact ?? lowestPossibleRisk(data)) * 10) / 10;
  const lowest = categoryFor(percent);
  const provisional = exact === null && lowest !== 'low';
  const riskCategory = exact === null && lowest === 'low' ? '' : lowest;

  const firedRules: FiredRule[] = [];
  for (const rule of allRules()) {
    if (rule.evaluate(data, { riskCategory, provisional })) {
      firedRules.push({
        id: rule.id,
        category: rule.category,
        description: rule.description,
        riskLevel: rule.riskLevel
      });
    }
  }

  return {
    riskCategory,
    provisional,
    tenYearRiskPercent: exact === null ? null : percent,
    missingItems: missingItems(data),
    firedRules
  };
}
