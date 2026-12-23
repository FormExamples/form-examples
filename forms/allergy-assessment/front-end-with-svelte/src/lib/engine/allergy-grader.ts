import { allergyRules } from './allergy-rules.js';
import { findMissingItems } from './completeness.js';
import type { AssessmentData, FiredRule, SeverityLevel } from './types.js';
import { calculateAllergyBurdenScore } from './utils.js';

const SEVERITY_ORDER: Record<SeverityLevel, number> = { '': 0, mild: 1, moderate: 2, severe: 3 };

export interface SeverityResult {
  /** `''` = withheld: nothing found so far, but a question that matters is blank. */
  severityLevel: SeverityLevel;
  /** True when a blank answer could still raise the severity. */
  provisional: boolean;
  missingItems: string[];
  firedRules: FiredRule[];
}

/**
 * The severity is the highest level among the rules that fire. With no rule above
 * mild it is mild, but only when every question that could raise it is answered.
 */
export function calculateAllergySeverity(data: AssessmentData): SeverityResult {
  const firedRules: FiredRule[] = allergyRules
    .filter((rule) => rule.evaluate(data))
    .map(({ id, category, description, severityLevel }) => ({
      id,
      category,
      description,
      severityLevel
    }));
  const missingItems = findMissingItems(data);

  let level: SeverityLevel = 'mild';
  for (const rule of firedRules) {
    if (SEVERITY_ORDER[rule.severityLevel] > SEVERITY_ORDER[level]) level = rule.severityLevel;
  }

  const incomplete = missingItems.length > 0;
  return {
    severityLevel: incomplete && level === 'mild' ? '' : level,
    provisional: incomplete && level === 'moderate',
    missingItems,
    firedRules
  };
}

/** The allergy burden score: the allergies recorded so far, weighted by severity. */
export function calculateAllergyBurden(data: AssessmentData): number {
  return calculateAllergyBurdenScore(data);
}
