import type { AssessmentData, GradingResult } from './types.js';
import { evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (ev.totalScore >= 8.0) {
    riskBand = 'high-probability-gout';
    recommendedAction =
      'High probability of acute gout (score >= 8.0; ~82% PPV) \u2014 treat acute gout flare (NSAID, colchicine, or short corticosteroid per NICE NG219) and plan urate-lowering therapy after flare; always exclude septic arthritis if febrile/systemically unwell.';
  } else if (ev.totalScore >= 4.5) {
    riskBand = 'intermediate-consider-aspiration';
    recommendedAction =
      'Intermediate probability of gout (score 4.5\u20137.5; ~31% probability) \u2014 perform synovial fluid aspiration for polarized-light microscopy (MSU/CPPD crystals + Gram stain/culture) or joint ultrasound.';
  } else if (complete) {
    riskBand = 'low-probability-gout';
    recommendedAction =
      'Low probability of gout (score <= 4.0; ~2.2% probability) \u2014 evaluate alternative causes of monoarthritis (septic arthritis, pseudogout/CPPD, reactive, psoriatic, or OA).';
  }
  const score = !complete && riskBand === '' ? null : ev.totalScore;
  const flaggedIssues = detectFlaggedIssues(data, ev, riskBand);
  return {
    score,
    riskBand,
    recommendedAction,
    complete,
    provisional: !complete,
    missingItems: ev.missingItems,
    firedRules: ev.firedRules,
    flaggedIssues
  };
}
