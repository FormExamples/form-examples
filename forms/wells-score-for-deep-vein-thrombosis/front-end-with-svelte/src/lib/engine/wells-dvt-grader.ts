import type {
  AssessmentData,
  FiredCriterion,
  GradingResult,
  RecommendedInvestigation,
  ThreeLevelBand,
  TwoLevelBand
} from './types';
import { wellsRules } from './wells-dvt-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Evaluate the ten Wells rules and collect the ones that fired.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  for (const rule of wellsRules) {
    try {
      if (rule.evaluate(data)) {
        fired.push({
          id: rule.id,
          criterion: rule.criterion,
          points: rule.points,
          category: rule.category,
          description: rule.description
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`Wells DVT rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Pure function: compute the full Wells DVT grade for the supplied data.
 *
 * Algorithm (spec §4):
 *   plus  = sum of +1 for each of the nine criteria whose value == 'yes'  // 0..9
 *   minus = alternativeDiagnosisAsLikely == 'yes' ? 2 : 0                  // 0 or 2
 *   wellsScore = plus - minus                                             // -2..9
 *   twoLevelBand   = wellsScore >= 2 ? 'likely' : 'unlikely'
 *   threeLevelBand = wellsScore >= 3 ? 'high' : wellsScore >= 1 ? 'moderate' : 'low'
 *   recommendedInvestigation = twoLevelBand == 'likely'
 *                            ? 'proximal-leg-vein-ultrasound' : 'd-dimer'
 *
 * A criterion left blank ('') has no points (null). While one is blank, "DVT
 * unlikely" is withheld (wellsScore null, bands and investigation ''); a band that
 * no missing answer can bring down is given as provisional (complete false).
 */
export function calculateWellsGrade(data: AssessmentData): GradingResult {
  const firedCriteria = evaluateCriteria(data);

  // The answer behind each rule. An unanswered criterion has no points (null): it
  // is not a "no".
  const answers: Record<string, string> = {
    'active-cancer': data.predisposing.activeCancer,
    'paralysis-or-immobilisation': data.predisposing.paralysisOrImmobilisation,
    'recently-bedridden-or-surgery': data.predisposing.recentlyBedriddenOrSurgery,
    'localised-tenderness': data.examination.localisedTenderness,
    'entire-leg-swollen': data.examination.entireLegSwollen,
    'calf-swelling-over-3cm': data.examination.calfSwellingOver3cm,
    'pitting-oedema': data.examination.pittingOedema,
    'collateral-superficial-veins': data.examination.collateralSuperficialVeins,
    'previously-documented-dvt': data.predisposing.previouslyDocumentedDvt,
    'alternative-diagnosis-as-likely': data.alternative.alternativeDiagnosisAsLikely
  };
  const criterionPoints: Record<string, number | null> = {};
  // Lowest total still possible: an unanswered criterion could yet add nothing,
  // and an unanswered alternative diagnosis could yet take 2 away.
  let lowestScore = 0;
  let complete = true;
  for (const rule of wellsRules) {
    const answered = answers[rule.criterion] !== '';
    const points = rule.evaluate(data) ? rule.points : 0;
    criterionPoints[rule.criterion] = answered ? points : null;
    lowestScore += answered ? points : Math.min(rule.points, 0);
    if (!answered) complete = false;
  }

  // "DVT unlikely" is given only for a full assessment. A band that no missing
  // answer can bring down stands, as provisional.
  const withheld = !complete && lowestScore < 2;
  const wellsScore = withheld ? null : lowestScore;
  const twoLevelBand: TwoLevelBand = withheld ? '' : lowestScore >= 2 ? 'likely' : 'unlikely';
  const threeLevelBand: ThreeLevelBand =
    lowestScore >= 3 ? 'high' : lowestScore >= 1 ? 'moderate' : complete ? 'low' : '';
  const recommendedInvestigation: RecommendedInvestigation = withheld
    ? ''
    : twoLevelBand === 'likely'
      ? 'proximal-leg-vein-ultrasound'
      : 'd-dimer';

  // Record the derived band decisions as audit rows, mirroring the grade_rule
  // table's `band` criteria.
  if (twoLevelBand !== '') {
    firedCriteria.push({
      id: 'R-TWO-LEVEL-BAND-01',
      criterion: 'two-level-band',
      points: 0,
      category: 'risk-band',
      description:
        twoLevelBand === 'likely'
          ? 'Wells >= 2 — DVT likely; offer a proximal leg vein ultrasound'
          : 'Wells <= 1 — DVT unlikely; offer a D-dimer test'
    });
  }
  if (threeLevelBand !== '') {
    firedCriteria.push({
      id: 'R-THREE-LEVEL-BAND-01',
      criterion: 'three-level-band',
      points: 0,
      category: 'risk-band',
      description:
        threeLevelBand === 'high'
          ? 'Wells >= 3 — high probability (original three-level rule)'
          : threeLevelBand === 'moderate'
            ? 'Wells 1-2 — moderate probability (original three-level rule)'
            : 'Wells <= 0 — low probability (original three-level rule)'
    });
  }

  const flaggedIssues = detectFlaggedIssues(data, wellsScore);

  return {
    criterionPoints,
    wellsScore,
    twoLevelBand,
    threeLevelBand,
    recommendedInvestigation,
    complete,
    firedCriteria,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
