import type { AssessmentData, FiredRule, GradingResult, RebaResult } from './types';
import { rebaInputs, tableA, tableB, tableC } from './reba-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { rebaRiskLevel } from './utils';

/**
 * The published REBA score.
 *
 * Score A is Table A (neck, trunk, legs) plus load and shock. Score B is Table B
 * (upper arm, lower arm, wrist) plus coupling. The REBA score is Table C (score A,
 * score B) plus the activity score, 1 to 15.
 *
 * While an input is unanswered it counts as the least it can be, which gives the
 * least severe score still possible. That score is never shown as the total: the
 * risk level is withheld if it would be negligible, and is provisional if not.
 */
export function calculateREBA(data: AssessmentData): RebaResult {
  const inputs = rebaInputs(data);
  const missingItems = inputs.filter((i) => i.score === null).map((i) => i.label);
  const value: Record<string, number> = {};
  for (const i of inputs) value[i.id] = i.score ?? i.least;

  const postureA = tableA[value['REBA-NECK'] - 1][value['REBA-TRUNK'] - 1][value['REBA-LEGS'] - 1];
  const scoreA = postureA + value['REBA-LOAD'] + value['REBA-SHOCK'];
  const postureB =
    tableB[value['REBA-LOWER-ARM'] - 1][value['REBA-UPPER-ARM'] - 1][value['REBA-WRIST'] - 1];
  const scoreB = postureB + value['REBA-COUPLING'];
  const scoreC = tableC[scoreA - 1][scoreB - 1];
  const activity = value['REBA-STATIC'] + value['REBA-REPEATED'] + value['REBA-RAPID'];
  const minimumScore = scoreC + activity;

  const complete = missingItems.length === 0;
  const riskLevel = complete || minimumScore > 1 ? rebaRiskLevel(minimumScore) : '';

  // The working: each recorded input, then the table results once they are final.
  const firedRules: FiredRule[] = inputs
    .filter((i) => i.score !== null)
    .map((i) => ({ id: i.id, system: i.system, description: i.label, score: i.score as number }));
  if (complete) {
    firedRules.push(
      {
        id: 'REBA-SCORE-A',
        system: 'Table A',
        description: `Score A: table A gives ${postureA}, plus load and shock`,
        score: scoreA
      },
      {
        id: 'REBA-SCORE-B',
        system: 'Table B',
        description: `Score B: table B gives ${postureB}, plus coupling`,
        score: scoreB
      },
      {
        id: 'REBA-SCORE-C',
        system: 'Table C',
        description: 'Score C: table C, from score A and score B',
        score: scoreC
      },
      {
        id: 'REBA-TOTAL',
        system: 'REBA',
        description: 'REBA score: score C plus the activity score',
        score: minimumScore
      }
    );
  }

  return {
    rebaScore: complete ? minimumScore : null,
    minimumScore,
    riskLevel,
    provisional: !complete && riskLevel !== '',
    missingItems,
    firedRules
  };
}

/** Full grading entry point for the form and the dashboard: the REBA result and the flags. */
export function gradeAssessment(data: AssessmentData): GradingResult {
  return {
    ...calculateREBA(data),
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
