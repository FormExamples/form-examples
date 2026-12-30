'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'normal-flexible-cystoscopy-complete');
  const grade = (changes) => engine.calculateGrade({ ...state, ...changes });

  // Large lesion (>= 30 mm) without bladderTumour flag -> abnormal, major (R-SEV-MAJOR-02), urgent (R-FU-URGENT-01).
  const largeLesion = grade({ tumourSizeMm: 35 });
  assert.equal(largeLesion.resultClassification, 'abnormal');
  assert.equal(largeLesion.abnormalitySeverity, 'major');
  assert.equal(largeLesion.reportingCategory, 'large-lesion');
  assert.equal(largeLesion.followUpUrgency, 'urgent');
  assert.equal(largeLesion.recommendation, 'specialist-referral');
  assert.ok(largeLesion.firedRules.some((r) => r.ruleId === 'R-SEV-MAJOR-02'));
  assert.ok(largeLesion.firedRules.some((r) => r.ruleId === 'R-FU-URGENT-01'));

  // Actionable moderate findings (bladder stones + bleeding complication) -> R-SEV-MODERATE-01, R-FU-RECOMMENDED-01, flags.
  const moderate = grade({
    bladderStones: true,
    complication: 'bleeding'
  });
  assert.equal(moderate.resultClassification, 'abnormal');
  assert.equal(moderate.abnormalitySeverity, 'moderate');
  assert.equal(moderate.reportingCategory, 'actionable-finding');
  assert.equal(moderate.followUpUrgency, 'recommended');
  assert.ok(moderate.firedRules.some((r) => r.ruleId === 'R-SEV-MODERATE-01'));
  assert.ok(moderate.firedRules.some((r) => r.ruleId === 'R-FU-RECOMMENDED-01'));
  assert.ok(
    moderate.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001' && f.priority === 'medium')
  );
  assert.ok(moderate.flags.some((f) => f.flagId === 'F-URGENT-REFERRAL-001'));

  // Measurable lesion (10–29 mm) with actionable finding -> measurable-lesion category.
  const measurable = grade({ inflammationCystitis: true, tumourSizeMm: 12 });
  assert.equal(measurable.abnormalitySeverity, 'moderate');
  assert.equal(measurable.reportingCategory, 'measurable-lesion');

  // Perforation complication -> high abnormal-requiring-action + high inadequate-technique flags.
  const perf = grade({ complication: 'perforation' });
  assert.ok(perf.flags.some((f) => f.flagId === 'F-ABNORMAL-ACTION-001' && f.priority === 'high'));
  assert.ok(
    perf.flags.some((f) => f.flagId === 'F-INADEQUATE-TECHNIQUE-001' && f.priority === 'high')
  );

  // Bladder tumour without size or originating request reference -> F-MISSING-MEASUREMENT-001 + F-UNEXPECTED-FINDING-001.
  const tumourNoReq = grade({
    bladderTumour: true,
    tumourSizeMm: null,
    originatingRequestReference: '',
    criticalResultCommunicated: true
  });
  assert.equal(tumourNoReq.resultClassification, 'critical');
  assert.ok(tumourNoReq.flags.some((f) => f.flagId === 'F-MISSING-MEASUREMENT-001'));
  assert.ok(tumourNoReq.flags.some((f) => f.flagId === 'F-UNEXPECTED-FINDING-001'));

  // Direct axis checks for inconclusive branches in gradeSeverity and gradeFollowUp.
  const incSev = engine.gradeSeverity(state, 'inconclusive');
  assert.equal(incSev.abnormalitySeverity, 'none');
  assert.equal(incSev.reportingCategory, 'indeterminate');
  assert.equal(incSev.firedRules[0].ruleId, 'R-SEV-NONE-02');

  const incFu = engine.gradeFollowUp(state, 'inconclusive', 'none');
  assert.equal(incFu.followUpUrgency, 'recommended');
  assert.equal(incFu.firedRules[0].ruleId, 'R-FU-RECOMMENDED-02');
};
