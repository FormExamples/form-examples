'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-chest-xray-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Non-diagnostic examination -> inconclusive (R-CLASS-INCONCLUSIVE-01, R-SEV-NONE-02, R-FU-RECOMMENDED-02) + high inadequate-technique flag.
  const nonDiag = grade({ examinationAdequacy: 'non-diagnostic' });
  assert.equal(nonDiag.resultClassification, 'inconclusive');
  assert.equal(nonDiag.abnormalitySeverity, 'none');
  assert.equal(nonDiag.reportingCategory, 'indeterminate');
  assert.equal(nonDiag.followUpUrgency, 'recommended');
  assert.equal(nonDiag.recommendation, 'further-imaging');
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-01'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-SEV-NONE-02'));
  assert.ok(nonDiag.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-02'));
  assert.ok(
    nonDiag.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high')
  );

  // Limited examination without impression -> inconclusive (R-CLASS-INCONCLUSIVE-02), medium inadequate-technique flag.
  const limited = grade({ examinationAdequacy: 'limited', impression: '' });
  assert.equal(limited.resultClassification, 'inconclusive');
  assert.ok(limited.firedRules.some((r) => r.ruleId === 'R-CLASS-INCONCLUSIVE-02'));
  assert.ok(
    limited.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'medium')
  );

  // Incidental finding only -> R-CLASS-ABNORMAL-02, R-SEV-MINOR-01, R-FU-RECOMMENDED-03, F-INCIDENTAL-FINDING-001.
  const incidental = grade({ incidentalFinding: true });
  assert.equal(incidental.resultClassification, 'abnormal');
  assert.equal(incidental.abnormalitySeverity, 'minor');
  assert.equal(incidental.reportingCategory, 'incidental');
  assert.equal(incidental.followUpUrgency, 'recommended');
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-CLASS-ABNORMAL-02'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-SEV-MINOR-01'));
  assert.ok(incidental.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-03'));
  assert.ok(incidental.flags.some((f) => f.flagId === 'F-INCIDENTAL-FINDING-001'));

  // Consolidation + bony lesion without projections or request ref -> F-URGENT-REFERRAL-001, F-MISSING-MEASUREMENT-001, F-UNEXPECTED-FINDING-001.
  const consolidation = grade({
    consolidation: true,
    bonyLesion: true,
    projections: '',
    originatingRequestReference: ''
  });
  assert.equal(consolidation.resultClassification, 'abnormal');
  assert.equal(consolidation.abnormalitySeverity, 'moderate');
  assert.ok(consolidation.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));
  assert.ok(consolidation.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  assert.ok(consolidation.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Direct axis check for major non-critical urgency branch in gradeFollowUp.
  const urgentFu = engine.gradeFollowUp(state, 'abnormal', 'major');
  assert.equal(urgentFu.followUpUrgency, 'urgent');
  assert.equal(urgentFu.firedRules[0].ruleId, 'R-FU-URGENT-01');
};
