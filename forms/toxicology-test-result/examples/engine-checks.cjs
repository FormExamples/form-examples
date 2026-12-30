'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find(
    (p) => p.name === 'paracetamol-below-treatment-line-minor-severity-status-missing'
  );
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Complete normal report -> normal (R-CLASS-NORMAL-01), none (R-SEV-NONE-01), routine (R-FU-ROUTINE-01), no-action.
  const normal = grade({
    overallResultStatus: 'normal',
    paracetamolNomogram: 'not-applicable'
  });
  assert.equal(normal.resultClassification, 'normal');
  assert.equal(normal.abnormalitySeverity, 'none');
  assert.equal(normal.reportingCategory, 'normal');
  assert.equal(normal.followUpUrgency, 'routine');
  assert.equal(normal.recommendation, 'no-action');
  assert.ok(normal.firedRules.some((r) => r.ruleId === 'R-CLASS-NORMAL-01'));
  assert.ok(normal.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-01'));
  assert.ok(normal.firedRules.some((r) => r.ruleId === 'R-FU-ROUTINE-01'));

  // Below-treatment-line with normal overallResultStatus -> minor severity + routine-follow-up recommendation.
  const belowLine = grade({ overallResultStatus: 'normal' });
  assert.equal(belowLine.resultClassification, 'normal');
  assert.equal(belowLine.abnormalitySeverity, 'minor');
  assert.equal(belowLine.followUpUrgency, 'routine');
  assert.equal(belowLine.recommendation, 'routine-follow-up');

  // Paracetamol plotted before 4 hours post-ingestion + delayed specimen -> F-DISCREPANCY-001 + medium F-INADEQUATE-TECHNIQUE-001.
  const pre4h = grade({
    overallResultStatus: 'normal',
    timeSinceIngestionHours: 2,
    specimenCondition: 'delayed'
  });
  assert.ok(pre4h.flags.some((f) => f.flagId === 'F-DISCREPANCY-001'));
  assert.ok(
    pre4h.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Abnormal result without originating request reference -> F-UNEXPECTED-FINDING-001.
  const noReq = grade({
    overallResultStatus: 'abnormal',
    paracetamolNomogram: 'not-applicable',
    originatingRequestReference: ''
  });
  assert.equal(noReq.resultClassification, 'abnormal');
  assert.ok(noReq.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Direct axis check for major non-critical urgency branch in gradeFollowUp.
  const normalState = {
    ...state,
    overallResultStatus: 'normal',
    paracetamolNomogram: 'not-applicable'
  };
  const urgentFu = engine.gradeFollowUp(normalState, 'abnormal', 'major');
  assert.equal(urgentFu.followUpUrgency, 'urgent');
  assert.equal(urgentFu.firedRules[0].ruleId, 'R-FU-URGENT-01');
};
