import type { AssessmentData, FiredRule, GradingResult, TinettiRuleDefinition } from './types';
import {
  scoreDomain,
  tinettiAnswers,
  tinettiBalanceItems,
  tinettiGaitItems
} from './tinetti-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { tinettiCategory } from './utils';

/**
 * Pure function: calculates the Tinetti score from patient assessment data.
 * Returns the total score (0-28), balance subscore (0-16), gait subscore (0-12),
 * its category label, and fired rules for each item that contributed to the score.
 *
 * Tinetti Total Score (0-28):
 *   25-28 = Low fall risk
 *   19-24 = Moderate fall risk
 *   0-18  = High fall risk
 */
export function calculateTinetti(data: AssessmentData): {
  tinettiTotal: number | null;
  highestPossibleScore: number;
  balanceScore: number | null;
  gaitScore: number | null;
  tinettiCategoryLabel: string;
  provisional: boolean;
  unansweredCount: number;
  firedRules: FiredRule[];
} {
  const answers = tinettiAnswers(data);
  const balance = scoreDomain(tinettiBalanceItems, answers.balance);
  const gait = scoreDomain(tinettiGaitItems, answers.gait);

  const firedRules: FiredRule[] = [];
  const addFired = (domain: string, items: TinettiRuleDefinition[], scores: (number | null)[]) => {
    items.forEach((item, i) => {
      const score = scores[i];
      if (score !== null && score > 0) {
        firedRules.push({ id: item.id, domain, description: item.text, score });
      }
    });
  };
  addFired('Balance', tinettiBalanceItems, answers.balance);
  addFired('Gait', tinettiGaitItems, answers.gait);

  // A lower score is worse, so an incomplete test is judged on the highest score
  // still possible. That can prove a raised risk, but it cannot prove a low one.
  const unansweredCount = balance.unanswered + gait.unanswered;
  const highestPossibleScore = balance.highest + gait.highest;
  const complete = unansweredCount === 0;
  const best = tinettiCategory(highestPossibleScore);
  const tinettiCategoryLabel = complete || best !== 'Low fall risk' ? best : '';

  return {
    tinettiTotal: complete ? highestPossibleScore : null,
    highestPossibleScore,
    balanceScore: balance.unanswered === 0 ? balance.sum : null,
    gaitScore: gait.unanswered === 0 ? gait.sum : null,
    tinettiCategoryLabel,
    provisional: !complete && tinettiCategoryLabel !== '',
    unansweredCount,
    firedRules
  };
}

/**
 * Full mobility grade: combines the Tinetti score with the additional
 * clinician flags into a single `GradingResult`. Shared entry point used by
 * both the wizard (on submit) and the dashboard sample rows so the two stay
 * aligned.
 */
export function gradeMobility(data: AssessmentData): GradingResult {
  const { tinettiCategoryLabel, ...tinetti } = calculateTinetti(data);
  const additionalFlags = detectAdditionalFlags(data);
  return {
    ...tinetti,
    tinettiCategory: tinettiCategoryLabel,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}
