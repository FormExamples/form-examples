import { allergyRules } from './allergy-rules.js';
import { findMissingItems } from './completeness.js';
import { calculateAllergyBurdenScore } from './types.js';

const SEVERITY_ORDER = { '': 0, mild: 1, moderate: 2, severe: 3 };

/**
 * The severity is the highest level among the rules that fire. With no rule above
 * mild it is mild, but only when every question that could raise it is answered.
 */
export function calculateAllergySeverity(data) {
  const firedRules = allergyRules
    .filter((rule) => rule.evaluate(data))
    .map(({ id, category, description, severityLevel }) => ({
      id,
      category,
      description,
      severityLevel
    }));
  const missingItems = findMissingItems(data);

  let level = 'mild';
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
export function calculateAllergyBurden(data) {
  return calculateAllergyBurdenScore(data);
}
