import type { AssessmentData, RiskLevel, FiredRule, GradingResult } from './types';
import { substanceRules } from './substance-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { gradeAudit, gradeDast, unansweredQuestions } from './utils';

/**
 * Pure function: evaluates all substance abuse rules against patient data.
 * Returns AUDIT score, DAST score, overall risk level, and all fired rules.
 */
export function calculateSubstanceGrade(data: AssessmentData): GradingResult {
  const firedRules: FiredRule[] = [];

  for (const rule of substanceRules) {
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
      console.warn(`Substance rule ${rule.id} evaluation failed:`, e);
    }
  }

  const audit = gradeAudit(data.alcoholUseAudit);
  const dast = gradeDast(data.drugUseDast);

  // The worst fired rule sets the overall risk; the AUDIT and DAST-10 bands are rules.
  // Low is withheld ('') until every question it depends on is answered.
  const maxGrade = firedRules.reduce((max, rule) => Math.max(max, rule.grade), 0);
  const missing = unansweredQuestions(data);
  const overallRisk: RiskLevel | '' =
    maxGrade >= 4
      ? 'critical'
      : maxGrade === 3
        ? 'high'
        : maxGrade === 2
          ? 'moderate'
          : missing.length > 0
            ? ''
            : 'low';
  const overallRiskProvisional = overallRisk !== '' && missing.some((m) => m.grade > maxGrade);

  return {
    auditScore: audit.score,
    auditMinimumScore: audit.minimumScore,
    auditRiskCategory: audit.category,
    auditProvisional: audit.provisional,
    dastScore: dast.score,
    dastMinimumScore: dast.minimumScore,
    dastRiskCategory: dast.category,
    dastProvisional: dast.provisional,
    overallRisk,
    overallRiskProvisional,
    firedRules,
    additionalFlags: detectAdditionalFlags(data),
    timestamp: new Date().toISOString()
  };
}
