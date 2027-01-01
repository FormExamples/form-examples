import type { AssessmentData, GradingResult } from './types.js';
import { SERIOUS_REACTIONS, evaluateScore } from './rules.js';
import { detectFlaggedIssues } from './flags.js';

export function calculateGrade(data: Partial<AssessmentData>): GradingResult {
  const ev = evaluateScore(data);
  const complete = ev.missingItems.length === 0;
  let riskBand = '';
  let recommendedAction = '';
  if (complete && ev.totalScore >= 9) {
    riskBand = 'definite-adr';
    recommendedAction =
      'Definite ADR (Naranjo >= 9) \u2014 record drug allergy/intolerance prominently in EHR, discontinue/avoid offending agent, and submit regulatory pharmacovigilance report (MHRA Yellow Card / FDA MedWatch).';
  } else if (complete && ev.totalScore >= 5) {
    riskBand = 'probable-adr';
    recommendedAction =
      'Probable ADR (Naranjo 5\u20138) \u2014 review continuation vs alternative therapy, document drug intolerance in patient record, and submit Yellow Card / MedWatch report.';
  } else if (complete && ev.totalScore >= 1) {
    riskBand = 'possible-adr';
    recommendedAction =
      'Possible ADR (Naranjo 1\u20134) \u2014 consider alternative causes alongside drug causality, monitor closely, and report if serious or unexpected.';
  } else if (complete) {
    riskBand = 'doubtful-adr';
    recommendedAction =
      'Doubtful ADR (Naranjo <= 0) \u2014 reaction likely related to factors other than the suspected drug; review differential diagnoses.';
  }
  const seriousness = SERIOUS_REACTIONS[data?.identification?.seriousness ?? ''];
  if (seriousness) {
    const advice = `SERIOUS reaction (${seriousness}) — submit an MHRA Yellow Card (or FDA MedWatch) report whatever the causality score.`;
    recommendedAction = `${advice} ${recommendedAction || 'Complete the Naranjo items to classify causality.'}`;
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
