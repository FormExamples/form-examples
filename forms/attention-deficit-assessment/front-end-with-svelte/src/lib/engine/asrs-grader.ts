import type { AssessmentData, FiredRule, GradingResult } from './types';
import { asrsRules } from './asrs-rules';
import { classifyPartA, completeSum, countPartAShadedItems } from './utils';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Pure function: evaluates all ASRS rules against patient data.
 * Returns the ASRS scores, screening result, fired rules, and flags.
 */
export function calculateASRS(data: AssessmentData): GradingResult {
  // Calculate Part A score (6 items, 0-24)
  const partAScores = [
    data.asrsPartA.focusDifficulty,
    data.asrsPartA.organizationDifficulty,
    data.asrsPartA.rememberingDifficulty,
    data.asrsPartA.avoidingTasks,
    data.asrsPartA.fidgeting,
    data.asrsPartA.overlyActive
  ];
  const partAScore = completeSum(partAScores);

  // Calculate Part B score (12 items, 0-48)
  const partBScores = [
    data.asrsPartB.carelessMistakes,
    data.asrsPartB.attentionDifficulty,
    data.asrsPartB.concentrationDifficulty,
    data.asrsPartB.misplacingThings,
    data.asrsPartB.distractedByNoise,
    data.asrsPartB.leavingSeat,
    data.asrsPartB.restlessness,
    data.asrsPartB.difficultyRelaxing,
    data.asrsPartB.talkingTooMuch,
    data.asrsPartB.finishingSentences,
    data.asrsPartB.difficultyWaiting,
    data.asrsPartB.interruptingOthers
  ];
  const partBScore = completeSum(partBScores);

  // Total ASRS score (0-72)
  const asrsTotal = partAScore === null || partBScore === null ? null : partAScore + partBScore;

  // Part A Screener: count items in shaded range
  const shadedCount = countPartAShadedItems(
    data.asrsPartA.focusDifficulty,
    data.asrsPartA.organizationDifficulty,
    data.asrsPartA.rememberingDifficulty,
    data.asrsPartA.avoidingTasks,
    data.asrsPartA.fidgeting,
    data.asrsPartA.overlyActive
  );

  // Inattentive subscore (Part A Q1-4 + Part B Q7-11): 9 items
  const inattentiveSubscore = completeSum([
    data.asrsPartA.focusDifficulty,
    data.asrsPartA.organizationDifficulty,
    data.asrsPartA.rememberingDifficulty,
    data.asrsPartA.avoidingTasks,
    data.asrsPartB.carelessMistakes,
    data.asrsPartB.attentionDifficulty,
    data.asrsPartB.concentrationDifficulty,
    data.asrsPartB.misplacingThings,
    data.asrsPartB.distractedByNoise
  ]);

  // Hyperactive-Impulsive subscore (Part A Q5-6 + Part B Q12-18): 9 items
  const hyperactiveImpulsiveSubscore = completeSum([
    data.asrsPartA.fidgeting,
    data.asrsPartA.overlyActive,
    data.asrsPartB.leavingSeat,
    data.asrsPartB.restlessness,
    data.asrsPartB.difficultyRelaxing,
    data.asrsPartB.talkingTooMuch,
    data.asrsPartB.finishingSentences,
    data.asrsPartB.difficultyWaiting,
    data.asrsPartB.interruptingOthers
  ]);

  const partAComplete = partAScore !== null;
  const classification = classifyPartA(shadedCount, partAComplete);
  const partAScreenerPositive = classification === '' ? null : shadedCount >= 4;
  const provisional = shadedCount >= 4 && !partAComplete;

  // Evaluate declarative rules
  const firedRules: FiredRule[] = [];
  for (const rule of asrsRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          domain: rule.domain,
          description: rule.description
        });
      }
    } catch (e) {
      console.warn(`ASRS rule ${rule.id} evaluation failed:`, e);
    }
  }

  // Detect flags
  const additionalFlags = detectAdditionalFlags(data);

  return {
    asrsTotal,
    partAScore,
    partBScore,
    inattentiveSubscore,
    hyperactiveImpulsiveSubscore,
    partAScreenerPositive,
    shadedCount,
    classification,
    provisional,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}
