import type {
  AssessmentData,
  DomainResult,
  OverallResult,
  FiredRule,
  GradingResult
} from './types';
import { devScreenRules, unansweredScreenItems } from './dev-rules';
import { detectAdditionalFlags } from './flagged-issues';

/**
 * Pure function: evaluates all developmental screening rules against child data.
 * Returns domain-level results and an overall developmental screen result.
 *
 * Domain results: Pass / Concern / Fail per domain
 * An unassessed domain stays '' and is never reported as a pass.
 * Overall: Normal (no concerns, every needed question answered) / Developmental Concern (any concern) / Developmental Delay (any fail)
 */
export function calculateDevelopmentalScreen(data: AssessmentData): {
  overallResult: OverallResult;
  provisional: boolean;
  domainResults: Record<string, DomainResult>;
  firedRules: FiredRule[];
} {
  const firedRules: FiredRule[] = [];

  for (const rule of devScreenRules) {
    try {
      if (rule.evaluate(data)) {
        firedRules.push({
          id: rule.id,
          domain: rule.domain,
          description: rule.description,
          result: rule.result
        });
      }
    } catch (e) {
      // Rule evaluation failed - log for debugging but continue screening
      console.warn(`Dev screen rule ${rule.id} evaluation failed:`, e);
    }
  }

  // Build domain results from the five core developmental domains
  const coreDomainsMap: Record<string, DomainResult> = {
    'Gross Motor': data.developmentalMilestones.grossMotor,
    'Fine Motor': data.developmentalMilestones.fineMotor,
    Language: data.developmentalMilestones.language,
    'Social-Emotional': data.developmentalMilestones.socialEmotional,
    Cognitive: data.developmentalMilestones.cognitive
  };

  // Determine overall result based on worst outcome
  const hasFail = firedRules.some((r) => r.result === 'fail');
  const hasConcern = firedRules.some((r) => r.result === 'concern');

  let overallResult: OverallResult;
  if (hasFail) {
    overallResult = 'developmental-delay';
  } else if (hasConcern) {
    overallResult = 'developmental-concern';
  } else {
    overallResult = 'normal';
  }

  const incomplete = unansweredScreenItems(data).length > 0;
  if (incomplete && overallResult === 'normal') overallResult = '';
  const provisional = incomplete && overallResult === 'developmental-concern';

  return { overallResult, provisional, domainResults: coreDomainsMap, firedRules };
}

/**
 * Full grading entry point: runs the developmental screen and the additional
 * safety-flag detector, returning a complete {@link GradingResult}. The same
 * function grades both the wizard (on submit) and the dashboard rows.
 */
export function calculatePediatricGrade(data: AssessmentData): GradingResult {
  const { overallResult, provisional, domainResults, firedRules } =
    calculateDevelopmentalScreen(data);
  const additionalFlags = detectAdditionalFlags(data);
  return {
    overallResult,
    provisional,
    domainResults,
    firedRules,
    additionalFlags,
    timestamp: new Date().toISOString()
  };
}
