import { evaluateAsa } from './asa-rules.js';
import { evaluateAirway } from './mallampati-rules.js';
import { evaluateRcri } from './rcri-rules.js';
import { evaluateStopbang } from './stopbang-rules.js';
import { worstRisk } from './types.js';

// Composite perioperative-risk grader.
//
// Runs the four sub-graders (ASA, Mallampati airway, RCRI, STOP-BANG) and
// promotes the worst sub-risk to the overall risk level. Also collects
// every fired rule for the report's audit trail.

function gradeAssessment(d) {
  const asa = evaluateAsa(d);
  const airway = evaluateAirway(d);
  const rcri = evaluateRcri(d);
  const stopbang = evaluateStopbang(d);

  // The worst sub-risk. An incomplete instrument can only raise it, so 'low' needs all four.
  const worst = [asa, airway, rcri, stopbang]
    .map((r) => r.riskLevel)
    .reduce((a, b) => worstRisk(a, b), '');
  const complete =
    asa.riskLevel !== '' && [airway, rcri, stopbang].every((r) => r.missing.length === 0);
  const overallRisk = worst === 'low' && !complete ? '' : worst;
  const provisional = !complete && overallRisk !== '' && overallRisk !== 'critical';

  const firedRules = [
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
    firedRules
  };
}

export { gradeAssessment };
