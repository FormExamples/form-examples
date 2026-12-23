import { detectAdditionalFlags } from './flagged-issues.js';
import { substanceRules } from './substance-rules.js';
import { gradeAudit, gradeDast, unansweredQuestions } from './utils.js';

// Pure scoring engine: evaluates all substance abuse rules against patient
// data and returns AUDIT score, DAST score, overall risk level, fired
// rules, and additional flags.
// Mirrors `src/lib/engine/substance-grader.ts` from the SvelteKit reference.

/**
 * Pure function: returns full GradingResult.
 */
function calculateSubstanceGrade(data) {
  const firedRules = [];
  for (let i = 0; i < substanceRules.length; i++) {
    const rule = substanceRules[i];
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
      console.warn('Substance rule ' + rule.id + ' evaluation failed:', e);
    }
  }

  const audit = gradeAudit(data.alcoholUseAudit);
  const dast = gradeDast(data.drugUseDast);

  // The worst fired rule sets the overall risk; the AUDIT and DAST-10 bands are rules.
  // Low is withheld ('') until every question it depends on is answered.
  const maxGrade = firedRules.reduce((max, rule) => Math.max(max, rule.grade), 0);
  const missing = unansweredQuestions(data);
  const overallRisk =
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

export { calculateSubstanceGrade };
