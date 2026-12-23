import type { AssessmentData, FiredItem, GradingResult, ItemScore, RiskBand } from './types';
import { auditcRules } from './auditc-rules';
import { detectFlaggedIssues } from './flagged-issues';

/**
 * Evaluate the three consumption-item rules and collect one fired record per
 * answered item, carrying the awarded 0-4 point value.
 */
export function evaluateItems(data: AssessmentData): FiredItem[] {
  const fired: FiredItem[] = [];
  for (const rule of auditcRules) {
    try {
      const points = rule.points(data);
      if (points === null) continue;
      fired.push({
        id: rule.id,
        item: rule.item,
        points,
        category: rule.category,
        description: rule.description
      });
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading.
      console.warn(`AUDIT-C rule ${rule.id} evaluation failed:`, e);
    }
  }
  return fired;
}

/** Derive the risk band from a total AUDIT-C score (0-12). */
export function bandForScore(auditcScore: number): RiskBand {
  if (auditcScore >= 11) return 'possible-dependence';
  if (auditcScore >= 8) return 'higher';
  if (auditcScore >= 5) return 'increasing';
  return 'lower';
}

/**
 * Pure function: compute the full AUDIT-C grade for the supplied assessment
 * data.
 *
 * Algorithm (spec §4): each answered item contributes its own 0-4 point value.
 * While an item is unanswered, `auditcScore` is null and `minimumScore` is the
 * lowest total still possible; the 'lower' band is withheld (''), and a higher
 * band already reached is reported as provisional if it could still rise.
 * `flagged-issues.ts` names the unanswered items separately.
 */
export function calculateAuditcGrade(data: AssessmentData): GradingResult {
  const firedItems = evaluateItems(data);
  const pointFor = (item: string): ItemScore =>
    (firedItems.find((f) => f.item === item)?.points ?? null) as ItemScore;

  const frequencyOfDrinkingPoint = pointFor('frequency-of-drinking');
  const typicalQuantityPoint = pointFor('typical-quantity');
  const heavyEpisodeFrequencyPoint = pointFor('heavy-episode-frequency');

  // The lowest and highest totals still possible, given the unanswered items.
  const minimumScore = firedItems.reduce((sum, f) => sum + f.points, 0);
  const unanswered = auditcRules.length - firedItems.length;
  const maximumScore = minimumScore + 4 * unanswered;

  const auditcScore = unanswered === 0 ? minimumScore : null;

  // An incomplete screen never reports the reassuring band, and never hides a
  // raised one: it reports the least severe band still possible.
  const lowestBand = bandForScore(minimumScore);
  const riskBand: RiskBand | '' = unanswered > 0 && lowestBand === 'lower' ? '' : lowestBand;
  const provisional = riskBand !== '' && bandForScore(maximumScore) !== riskBand;
  const positiveScreen = minimumScore >= 5 ? true : unanswered > 0 ? null : false;

  // Record the derived risk-band decision as a `total` audit row, mirroring
  // the grade_rule table's `total` parameter.
  const atLeast = unanswered > 0 ? 'at least ' : '';
  firedItems.push({
    id: 'R-TOTAL-BAND-01',
    item: 'total',
    points: 0,
    category: 'total-band',
    description:
      positiveScreen === null
        ? `AUDIT-C incomplete — ${unanswered} of 3 items unanswered; risk band withheld`
        : positiveScreen
          ? `AUDIT-C ${atLeast}${minimumScore} of 12 (>= 5) — positive screen (${provisional ? 'at least ' : ''}${riskBand})`
          : `AUDIT-C ${minimumScore} of 12 — below the positive-screen cut of 5 (lower risk)`
  });

  const flaggedIssues = detectFlaggedIssues(data, minimumScore);

  return {
    frequencyOfDrinkingPoint,
    typicalQuantityPoint,
    heavyEpisodeFrequencyPoint,
    auditcScore,
    minimumScore,
    riskBand,
    provisional,
    positiveScreen,
    firedItems,
    flaggedIssues,
    timestamp: new Date().toISOString()
  };
}
