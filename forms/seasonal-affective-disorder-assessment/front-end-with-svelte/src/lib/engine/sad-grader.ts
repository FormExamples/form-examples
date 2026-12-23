import type {
  AssessmentData,
  FiredRule,
  GradingResult,
  CombinedSeverity,
  SpaqBand,
  Phq9Band
} from './types';
import { spaqItems, phq9Items, classifySpaq, classifyPhq9 } from './sad-rules';
import { detectAdditionalFlags } from './flagged-issues';

/** The points of an item, or null when it is unanswered (never 0). */
function answered(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function sum(points: (number | null)[]): number {
  return points.reduce<number>((total, score) => total + (score ?? 0), 0);
}

/**
 * Pure SAD grader. Computes the SPAQ Global Seasonality Score (0-24) and band,
 * the PHQ-9 depression score (0-27) and band, and the combined severity.
 *
 * Combined severity rules (first match wins):
 *   1. critical — active suicidal ideation/intent, self-harm or previous
 *                 attempt, PHQ-9 item 9 >= 1, or PHQ-9 total >= 20.
 *   2. severe   — SAD likely with PHQ-9 moderately-severe.
 *   3. moderate — SAD likely, or PHQ-9 band moderate / moderately-severe.
 *   4. mild     — SPAQ subsyndromal, or PHQ-9 band mild.
 *   5. no-sad   — otherwise, with every question above answered; else ''.
 */
export function calculateSadGrade(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];

  // ─── SPAQ Global Seasonality Score ───────────────────────
  const spaqPoints = spaqItems.map((item) =>
    answered(
      (data[item.section] as unknown as Record<string, Record<string, unknown>>)[item.subsection][
        item.field
      ]
    )
  );
  spaqItems.forEach((item, i) => {
    const score = spaqPoints[i];
    if (score !== null) {
      firedRules.push({
        id: item.id,
        category: `SPAQ • ${item.category}`,
        description: item.label,
        score
      });
    }
  });
  const spaqMinimumScore = sum(spaqPoints);
  const spaqComplete = !spaqPoints.includes(null);
  const spaqScore = spaqComplete ? spaqMinimumScore : null;
  const spaqReached = classifySpaq(spaqMinimumScore);
  // The lowest band is withheld ('') until every item is answered.
  const spaqBand: SpaqBand | '' = !spaqComplete && spaqReached === 'no-sad' ? '' : spaqReached;
  const spaqProvisional = !spaqComplete && spaqBand === 'subsyndromal';

  // ─── PHQ-9 ───────────────────────────────────────────────
  const phq9Points = phq9Items.map((item) => answered(data.currentMood.phq9[item.field]));
  phq9Items.forEach((item, i) => {
    const score = phq9Points[i];
    if (score !== null) {
      firedRules.push({
        id: item.id,
        category: `PHQ-9 • ${item.category}`,
        description: item.label,
        score
      });
    }
  });
  const phq9MinimumScore = sum(phq9Points);
  const phq9Blank = phq9Points.filter((score) => score === null).length;
  // Published rule: the mean of the answered items stands in for one or two blanks;
  // with more, there is no total.
  const phq9SubstitutedItems = phq9Blank <= 2 ? phq9Blank : 0;
  const phq9Score = phq9Blank <= 2 ? Math.round((phq9MinimumScore * 9) / (9 - phq9Blank)) : null;
  const phq9Reached = classifyPhq9(phq9Score ?? phq9MinimumScore);
  const phq9Band: Phq9Band | '' =
    phq9Score === null && phq9Reached === 'minimal' ? '' : phq9Reached;
  const phq9Provisional = phq9Score === null && phq9Band !== '' && phq9Band !== 'severe';

  // ─── Combined severity ───────────────────────────────────
  const risk = data.riskAssessment;
  const phq9Q9 = answered(data.currentMood.phq9.q9);
  // An answer still missing here could raise the severity as far as critical.
  const missing =
    !spaqComplete ||
    phq9Score === null ||
    phq9Q9 === null ||
    risk.suicidalIdeation === '' ||
    risk.suicidalIntent === '' ||
    risk.selfHarm === '' ||
    risk.previousAttempt === '';

  let combinedSeverity: CombinedSeverity | '';
  if (
    risk.suicidalIdeation === 'yes' ||
    risk.suicidalIntent === 'yes' ||
    risk.selfHarm === 'yes' ||
    risk.previousAttempt === 'yes' ||
    (phq9Q9 ?? 0) >= 1 ||
    phq9Band === 'severe'
  ) {
    combinedSeverity = 'critical';
  } else if (spaqBand === 'sad-likely' && phq9Band === 'moderately-severe') {
    combinedSeverity = 'severe';
  } else if (
    spaqBand === 'sad-likely' ||
    phq9Band === 'moderate' ||
    phq9Band === 'moderately-severe'
  ) {
    combinedSeverity = 'moderate';
  } else if (spaqBand === 'subsyndromal' || phq9Band === 'mild') {
    combinedSeverity = 'mild';
  } else {
    combinedSeverity = missing ? '' : 'no-sad';
  }
  const combinedSeverityProvisional =
    missing && combinedSeverity !== '' && combinedSeverity !== 'critical';

  const result = {
    spaqScore,
    spaqMinimumScore,
    spaqBand,
    spaqProvisional,
    phq9Score,
    phq9MinimumScore,
    phq9SubstitutedItems,
    phq9Band,
    phq9Provisional,
    combinedSeverity,
    combinedSeverityProvisional,
    firedRules
  };
  return {
    ...result,
    additionalFlags: detectAdditionalFlags(data, result),
    timestamp: new Date().toISOString()
  };
}
