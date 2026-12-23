import type { FiredRule, FitnessBand, GradingResult, MedifAssessment } from './types.js';
import { unansweredItems } from './completeness.js';
import { FITNESS_RULES, ruleContext } from './fitness-rules.js';
import { detectSafetyFlags } from './flagged-issues.js';
import { addDaysIso, bandRank, deskRecommendationFor, maxBand } from './utils.js';

/**
 * Grade a MEDIF: the worst band of any rule that fires is the band. "Fit" is only
 * given once every scored question is answered; a worse band is shown at once.
 */
export function evaluateFitness(data: MedifAssessment): GradingResult {
  const context = ruleContext(data);
  const firedRules: FiredRule[] = FITNESS_RULES.filter((r) => r.fires(data, context))
    .map((r) => ({
      id: r.id,
      category: r.category,
      band: r.band,
      description: r.describe(data, context)
    }))
    .sort((a, b) => bandRank(b.band) - bandRank(a.band));

  const worst = firedRules.reduce<FitnessBand>((acc, r) => maxBand(acc, r.band), 'fit');
  const missingItems = unansweredItems(data);
  const incomplete = missingItems.length > 0;
  const band = worst === 'fit' && incomplete ? '' : worst;

  return {
    band,
    // "Unfit" cannot get worse, so it is never provisional.
    provisional: incomplete && band !== '' && band !== 'unfit-to-fly',
    missingItems,
    firedRules,
    safetyFlags: detectSafetyFlags(data),
    deskRecommendation: deskRecommendationFor(band),
    validUntil: addDaysIso(data.physicianSignatureDate, 10)
  };
}
