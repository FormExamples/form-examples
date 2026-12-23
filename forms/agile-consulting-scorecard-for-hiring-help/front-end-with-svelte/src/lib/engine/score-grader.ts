import type { AgileConsultingScorecardAssessment, FiredRule, GradeResult } from './types.js';
import { gradeManifesto } from './manifesto-rules.js';
import { gradePrinciples } from './principles-rules.js';
import { computeFlags } from './flagged-issues.js';
import { bandToRecommendation, settleBand } from './utils.js';

// Top-level scoring entrypoint: the total score, the manifesto/principles
// subtotals, the readiness band, fired rules, and readiness flags.
//
// Algorithm: sum-of-points. One point per "yes" answer across the 16 items.
// The band is read from a fixed table (see `utils.totalToBand`), and is withheld
// or marked provisional while blank items could still change it.
export function gradeScorecard(data: AgileConsultingScorecardAssessment): GradeResult {
  const manifesto = gradeManifesto(data.manifesto);
  const principles = gradePrinciples(data.principles);
  const itemRules = [...manifesto.firedRules, ...principles.firedRules];

  const missingItems = itemRules
    .filter((rule) => rule.grade === 'unanswered')
    .map((rule) =>
      rule.instrument === 'manifesto'
        ? `Manifesto ${rule.itemNumber}`
        : `Principle ${Number(rule.itemNumber) - 4}`
    );

  const scoreTotal = manifesto.subtotal + principles.subtotal;
  const { band, provisional } = settleBand(scoreTotal, missingItems.length);
  const additionalFlags = computeFlags(data, missingItems);
  const hasGaps = additionalFlags.some((flag) => flag.category !== 'other');

  const firedRules: FiredRule[] = [...itemRules];
  if (band !== '') {
    firedRules.push({
      ruleId: `R-COMPOSITE-${band.toUpperCase()}`,
      instrument: 'composite',
      itemNumber: null,
      grade: '',
      pointsAwarded: 0,
      category: 'composite',
      description: provisional
        ? `Total ${scoreTotal}/16 with ${missingItems.length} blank places the organization in the "${band}" readiness band at best.`
        : `Total ${scoreTotal}/16 places the organization in the "${band}" readiness band.`
    });
  }

  return {
    scoreTotal,
    manifestoSubtotal: manifesto.subtotal,
    principlesSubtotal: principles.subtotal,
    computedBand: band,
    provisional,
    missingItems,
    recommendation: bandToRecommendation(band, hasGaps),
    firedRules,
    additionalFlags
  };
}
