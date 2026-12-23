import type { AssessmentData, DassSeverity, FiredRule, SubscaleScore } from './types';
import { dass21Rules } from './dass21-rules';
import { classifyDassAnxiety, classifyDassDepression, classifyDassStress } from './utils';

const ITEMS_PER_SUBSCALE = 7;

/**
 * One subscale result. Items only add points, so while one is unanswered the
 * total can only rise: a "normal" result is withheld and a higher band is a
 * minimum. "Extremely severe" is the top band, so it is final.
 */
function subscaleScore(
  raw: number,
  answered: number,
  classify: (scaled: number) => DassSeverity
): SubscaleScore {
  const severity = classify(raw * 2);
  const incomplete = answered < ITEMS_PER_SUBSCALE;
  if (incomplete && severity === 'normal') {
    return { raw: null, scaled: null, severity: '', provisional: false, answered };
  }
  return {
    raw,
    scaled: raw * 2,
    severity,
    provisional: incomplete && severity !== 'extremely-severe',
    answered
  };
}

/**
 * Pure function: evaluates DASS-21 across all 21 items.
 *
 * For each subscale (Depression, Anxiety, Stress) we sum the seven 0–3 item
 * responses, then double the raw total to align with the published DASS-42
 * normative cutoffs. Unanswered items are never read as 0: see `subscaleScore`.
 */
export function calculateDass21(data: AssessmentData): {
  depression: SubscaleScore;
  anxiety: SubscaleScore;
  stress: SubscaleScore;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];
  const totals = { depression: 0, anxiety: 0, stress: 0 };
  const answered = { depression: 0, anxiety: 0, stress: 0 };

  for (const rule of dass21Rules) {
    try {
      const value = rule.evaluate(data);
      if (value !== null && value !== undefined) {
        totals[rule.subscale] += value;
        answered[rule.subscale]++;
        firedRules.push({
          id: rule.id,
          subscale: rule.subscale,
          itemNumber: rule.itemNumber,
          description: rule.description,
          score: value
        });
      }
    } catch (e) {
      console.warn(`DASS-21 rule ${rule.id} evaluation failed:`, e);
    }
  }

  return {
    depression: subscaleScore(totals.depression, answered.depression, classifyDassDepression),
    anxiety: subscaleScore(totals.anxiety, answered.anxiety, classifyDassAnxiety),
    stress: subscaleScore(totals.stress, answered.stress, classifyDassStress),
    firedRules
  };
}
