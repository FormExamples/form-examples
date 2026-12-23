import type { AssessmentData, ASRMStage, SeverityLevel, FiredRule, GradingResult } from './types';
import { endoRules, missingSeverityAnswers } from './endo-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { calculateEHP30Total, ehp30MinimumMean } from './utils';

/**
 * Pure function: evaluates all endometriosis rules against patient data.
 * Returns ASRM stage, EHP-30 score, overall severity, and all fired rules.
 */
export function calculateEndoGrade(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];

  for (const rule of endoRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          category: rule.category,
          description: rule.description,
          grade: rule.grade
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue grading
      console.warn(`Endo rule ${rule.id} evaluation failed:`, e);
    }
  }

  const asrmStage = deriveASRMStage(data);

  // Calculate EHP-30 total score
  const ehp30Score = calculateEHP30Total(
    data.qualityOfLife.painDomainScore,
    data.qualityOfLife.controlPowerlessnessScore,
    data.qualityOfLife.emotionalWellbeingScore,
    data.qualityOfLife.socialSupportScore,
    data.qualityOfLife.selfImageScore
  );

  // Determine overall severity
  const complete = missingSeverityAnswers(data).length === 0;
  const overallSeverity = deriveOverallSeverity(
    firedRules,
    asrmStage,
    ehp30MinimumMean(data.qualityOfLife),
    complete
  );
  const provisional = !complete && (overallSeverity === 'moderate' || overallSeverity === 'severe');

  const additionalFlags = detectAdditionalFlags(data);

  return {
    asrmStage,
    ehp30Score,
    overallSeverity,
    provisional,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}

/**
 * Revised ASRM stage. It is scored from what is seen at surgery, so it is only
 * ever the stage recorded there, and null when the patient has none.
 */
function deriveASRMStage(data: AssessmentData): ASRMStage | null {
  switch (data.surgicalHistory.asrmStageAtSurgery) {
    case 'I':
      return 1;
    case 'II':
      return 2;
    case 'III':
      return 3;
    case 'IV':
      return 4;
    default:
      return null;
  }
}

/**
 * Overall severity from the fired rules, the ASRM stage at surgery and the lowest
 * EHP-30 mean the answers so far allow. '' while a mild result is not certain.
 */
function deriveOverallSeverity(
  firedRules: FiredRule[],
  asrmStage: ASRMStage | null,
  ehp30Minimum: number,
  complete: boolean
): SeverityLevel {
  const maxGrade = firedRules.length > 0 ? Math.max(...firedRules.map((r) => r.grade)) : 0;
  const totalGrade = firedRules.reduce((sum, r) => sum + r.grade, 0);

  if (maxGrade >= 4 || totalGrade > 40 || asrmStage === 4) return 'critical';
  if (maxGrade >= 3 || totalGrade > 15 || asrmStage === 3 || ehp30Minimum > 75) return 'severe';
  if (maxGrade >= 2 || totalGrade > 5 || asrmStage === 2 || ehp30Minimum > 50) return 'moderate';
  return complete ? 'mild' : '';
}
