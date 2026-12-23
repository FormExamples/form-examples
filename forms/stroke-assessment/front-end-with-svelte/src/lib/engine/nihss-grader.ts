import type { AssessmentData, FiredRule } from './types';
import { nihssItems } from './nihss-rules';
import { nihssCategory } from './result-text';

/**
 * Pure function: calculates the NIHSS score from patient assessment data.
 * Returns the total score (0-42), its category label, and fired rules
 * for each item that contributed to the score.
 *
 * An unanswered item can only raise the total, so with any missing the total is
 * a minimum. A minimum of 0 and a category below moderate would read as
 * reassuring, so they are withheld as null and ''.
 *
 * NIHSS Scoring:
 *   0     = No stroke symptoms
 *   1-4   = Minor stroke
 *   5-15  = Moderate stroke
 *   16-20 = Moderate to severe stroke
 *   21-42 = Severe stroke
 */
export function calculateNIHSS(data: AssessmentData): {
  nihssScore: number | null;
  nihssCategoryLabel: string;
  complete: boolean;
  missingItems: string[];
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  const scores: (number | null)[] = [
    data.levelOfConsciousness.loc,
    data.levelOfConsciousness.locQuestions,
    data.levelOfConsciousness.locCommands,
    data.bestGazeVisual.bestGaze,
    data.bestGazeVisual.visual,
    data.facialPalsy.facialPalsy,
    data.facialPalsy.leftArm,
    data.facialPalsy.rightArm,
    data.facialPalsy.leftLeg,
    data.facialPalsy.rightLeg,
    data.limbAtaxiaSensory.limbAtaxia,
    data.limbAtaxiaSensory.sensory,
    data.languageDysarthria.bestLanguage,
    data.languageDysarthria.dysarthria,
    data.extinctionInattention.extinctionInattention
  ];

  let sum = 0;
  const missingItems: string[] = [];

  for (const [i, item] of nihssItems.entries()) {
    const score = scores[i];
    if (score === null) {
      missingItems.push(item.name);
    } else if (score > 0) {
      firedRules.push({ id: item.id, domain: item.domain, description: item.text, score });
      sum += score;
    }
  }

  const complete = missingItems.length === 0;
  const nihssScore = complete || sum > 0 ? sum : null;
  const nihssCategoryLabel = complete || sum >= 5 ? nihssCategory(sum) : '';

  return { nihssScore, nihssCategoryLabel, complete, missingItems, firedRules };
}
