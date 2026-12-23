// Composite perioperative-risk grader.
//
// Runs the four sub-graders (ASA, Mallampati airway, RCRI, STOP-BANG),
// promotes the worst sub-risk to the overall risk level, collects every fired
// rule for the report's audit trail, and attaches the independent flagged
// issues.

import type { AssessmentData, FiredRule, GradingResult, RiskLevel } from './types';
import { evaluateAsa } from './asa-rules';
import { evaluateAirway } from './mallampati-rules';
import { evaluateRcri } from './rcri-rules';
import { evaluateStopbang } from './stopbang-rules';
import { detectAdditionalFlags } from './flagged-issues';
import { worstRisk } from './utils';

/**
 * Pure function: grades the assessment with all four instruments and returns
 * the composite perioperative risk, the fired-rule audit trail, and flags.
 */
export function gradeAssessment(d: AssessmentData): GradingResult {
  const asa = evaluateAsa(d);
  const airway = evaluateAirway(d);
  const rcri = evaluateRcri(d);
  const stopbang = evaluateStopbang(d);

  // The worst sub-risk. An incomplete instrument can only raise it, so 'low' needs all four.
  const worst = [asa, airway, rcri, stopbang]
    .map((r) => r.riskLevel)
    .reduce<RiskLevel>((a, b) => worstRisk(a, b), '');
  const complete =
    asa.riskLevel !== '' && [airway, rcri, stopbang].every((r) => r.missing.length === 0);
  const overallRisk = worst === 'low' && !complete ? '' : worst;
  const provisional = !complete && overallRisk !== '' && overallRisk !== 'critical';

  const firedRules: FiredRule[] = [
    ...asa.firedRules,
    ...airway.firedRules,
    ...rcri.firedRules,
    ...stopbang.firedRules
  ];

  return {
    asa,
    airway,
    rcri,
    stopbang,
    overallRisk,
    provisional,
    firedRules,
    additionalFlags: detectAdditionalFlags(d),
    timestamp: new Date().toISOString()
  };
}
