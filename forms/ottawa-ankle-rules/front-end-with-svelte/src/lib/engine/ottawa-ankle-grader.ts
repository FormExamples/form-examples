import type { AssessmentData, FiredCriterion, GradingResult, OttawaDecision, YesNo } from './types';
import { allOf, anyOf, known, ottawaRules, unableToBearWeight } from './ottawa-ankle-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Evaluate the six Ottawa criteria and collect the ones whose finding is
 * positive. Criteria A3 and F3 share the derived unable-to-bear-weight input,
 * so both fire together when weight-bearing is absent; the shared derivation is
 * flattened to a single 'both'-region row so the report reads cleanly.
 */
export function evaluateCriteria(data: AssessmentData): FiredCriterion[] {
  const fired: FiredCriterion[] = [];
  let weightRowAdded = false;

  for (const rule of ottawaRules) {
    try {
      if (!rule.evaluate(data)) continue;
      if (rule.criterion === 'unable-to-bear-weight') {
        // A3 and F3 collapse to a single 'both' row (feeds both decisions).
        if (weightRowAdded) continue;
        weightRowAdded = true;
        fired.push({
          id: 'A3/F3',
          region: 'both',
          criterion: rule.criterion,
          description: rule.description
        });
        continue;
      }
      fired.push({
        id: rule.id,
        region: rule.region,
        criterion: rule.criterion,
        description: rule.description
      });
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`Ottawa rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/**
 * Pure function: compute the two independent Ottawa imaging decisions.
 *
 * Algorithm (spec §4), over three truth values (true, false, null = unknown):
 *   unableToBearWeight = not able immediately AND not able now
 *   ankleXrayIndicated = malleolarZonePain AND
 *     ( lateralMalleolusTenderness OR medialMalleolusTenderness OR unableToBearWeight )
 *   footXrayIndicated  = midfootZonePain AND
 *     ( fifthMetatarsalBaseTenderness OR navicularTenderness OR unableToBearWeight )
 *
 * The two decisions are independent (ankle only, foot only, both, or neither is
 * valid); `unableToBearWeight` feeds both. The rule is used to rule a fracture
 * out, so an unanswered finding is never read as negative: a decision it could
 * change is null, and `missingItems` names the findings that are needed.
 */
export function calculateOttawaDecision(data: AssessmentData): OttawaDecision {
  const { painZones, ankleTenderness, footTenderness, weightBearing } = data;
  const cannotBearWeight = unableToBearWeight(data);

  const ankleFinding = anyOf([
    known(ankleTenderness.lateralMalleolusTenderness),
    known(ankleTenderness.medialMalleolusTenderness),
    cannotBearWeight
  ]);
  const ankleXrayIndicated = allOf([known(painZones.malleolarZonePain), ankleFinding]);

  const footFinding = anyOf([
    known(footTenderness.fifthMetatarsalBaseTenderness),
    known(footTenderness.navicularTenderness),
    cannotBearWeight
  ]);
  const footXrayIndicated = allOf([known(painZones.midfootZonePain), footFinding]);

  // Name only the answers that could still change a withheld decision.
  const ankleFindingNeeded = ankleXrayIndicated === null && ankleFinding === null;
  const footFindingNeeded = footXrayIndicated === null && footFinding === null;
  const missingItems: string[] = [];
  const need = (answer: YesNo, label: string): void => {
    if (answer === '') missingItems.push(label);
  };
  if (ankleXrayIndicated === null) need(painZones.malleolarZonePain, 'malleolar-zone pain');
  if (footXrayIndicated === null) need(painZones.midfootZonePain, 'midfoot-zone pain');
  if (ankleFindingNeeded) {
    need(ankleTenderness.lateralMalleolusTenderness, 'lateral malleolus tenderness');
    need(ankleTenderness.medialMalleolusTenderness, 'medial malleolus tenderness');
  }
  if (footFindingNeeded) {
    need(footTenderness.fifthMetatarsalBaseTenderness, 'fifth-metatarsal-base tenderness');
    need(footTenderness.navicularTenderness, 'navicular tenderness');
  }
  if (ankleFindingNeeded || footFindingNeeded) {
    if (cannotBearWeight === null) {
      need(
        weightBearing.ableToBearWeightImmediately,
        'able to bear weight immediately after the injury'
      );
      need(weightBearing.ableToBearWeightNow, 'able to bear weight at assessment');
    }
  }

  return {
    unableToBearWeight: cannotBearWeight,
    ankleXrayIndicated,
    footXrayIndicated,
    missingItems
  };
}

/** Compute the full Ottawa grade: the two decisions, fired criteria, and flags. */
export function gradeOttawaAnkleRules(data: AssessmentData): GradingResult {
  const decision = calculateOttawaDecision(data);
  const firedCriteria = evaluateCriteria(data);
  const flaggedIssues = detectFlaggedIssues(data, decision);

  return {
    ...decision,
    firedCriteria,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
