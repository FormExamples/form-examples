import { asrsRules } from './asrs-rules.js';
import { classifyPartA, completeSum, countPartAShadedItems } from './types.js';

// ASRS grader. Pure functions: take an `AssessmentData` object and return
// the Part A score, Part B score, total, subscores, screening result
// and the list of rules that fired.
//
// The screening result comes from Part A alone: four or more answers in the
// shaded range (Kessler 2005, WHO ASRS v1.1). The totals are for information;
// the instrument gives no cut-off for them and no subtype.

/** Pure function: evaluate ASRS scoring against patient data. */
function calculateASRS(data) {
  const partAScores = [
    data.asrsPartA.focusDifficulty,
    data.asrsPartA.organizationDifficulty,
    data.asrsPartA.rememberingDifficulty,
    data.asrsPartA.avoidingTasks,
    data.asrsPartA.fidgeting,
    data.asrsPartA.overlyActive
  ];
  const partAScore = completeSum(partAScores);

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

  const asrsTotal = partAScore === null || partBScore === null ? null : partAScore + partBScore;

  const shadedCount = countPartAShadedItems(
    data.asrsPartA.focusDifficulty,
    data.asrsPartA.organizationDifficulty,
    data.asrsPartA.rememberingDifficulty,
    data.asrsPartA.avoidingTasks,
    data.asrsPartA.fidgeting,
    data.asrsPartA.overlyActive
  );

  // Q1-4 and Q7-11 are the inattentive items, Q5-6 and Q12-18 the
  // hyperactive-impulsive ones: nine each.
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

  const firedRules = [];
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
    firedRules
  };
}

export { calculateASRS };
