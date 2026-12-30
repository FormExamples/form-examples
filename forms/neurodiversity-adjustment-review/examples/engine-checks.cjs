'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function flattenState(s) {
  return {
    worker: { ...s.worker },
    manager: { ...s.manager },
    managerName: s.manager.name,
    managerRole: s.manager.role,
    managerJobTitle: s.manager.jobTitle,
    managerDepartment: s.manager.department,
    managerEmail: s.manager.email,
    managerPhone: s.manager.phone,
    workerName: s.worker.name,
    workerJobTitle: s.worker.jobTitle,
    workerDepartment: s.worker.department,
    employeeReference: s.worker.employeeReference,
    workerEmail: s.worker.email,
    workerPhone: s.worker.phone,
    reviewStatus: s.review.reviewStatus,
    responseReference: s.review.responseReference,
    reviewMethod: s.review.reviewMethod,
    reviewDate: s.review.reviewDate,
    nextReviewDate: s.review.nextReviewDate,
    effectivenessWorkingEnvironment: s.effectiveness.effectivenessWorkingEnvironment,
    effectivenessEquipmentTechnology: s.effectiveness.effectivenessEquipmentTechnology,
    effectivenessWorkingArrangements: s.effectiveness.effectivenessWorkingArrangements,
    effectivenessCommunication: s.effectiveness.effectivenessCommunication,
    effectivenessSupportMentoring: s.effectiveness.effectivenessSupportMentoring,
    effectivenessRecruitmentProcess: s.effectiveness.effectivenessRecruitmentProcess,
    effectivenessPolicyDress: s.effectiveness.effectivenessPolicyDress,
    effectivenessOther: s.effectiveness.effectivenessOther,
    workerFeedback: s.experience.workerFeedback,
    workerSatisfied: s.experience.workerSatisfied,
    wellbeingChange: s.experience.wellbeingChange,
    barriersDetail: s.experience.barriersDetail,
    changesNeeded: s.changes.changesNeeded,
    changesDetail: s.changes.changesDetail,
    updatedAdjustmentsDetail: s.changes.updatedAdjustmentsDetail,
    occupationalHealthRereferral: s.changes.occupationalHealthRereferral,
    escalated: s.meta.escalated,
    escalationDetail: s.meta.escalationDetail,
    notes: s.meta.notes
  };
}

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

const EFF_KEYS = [
  'effectivenessWorkingEnvironment',
  'effectivenessEquipmentTechnology',
  'effectivenessWorkingArrangements',
  'effectivenessCommunication',
  'effectivenessSupportMentoring',
  'effectivenessRecruitmentProcess',
  'effectivenessPolicyDress',
  'effectivenessOther'
];

module.exports = function check(engine) {
  const effective = flattenState(personas[0].state);

  // No effectiveness ratings answered + no next review date: R-EFFECT-NOT-ASSESSED, R-WELL-UNANSWERED, R-NEXT-UNANSWERED.
  {
    const d = clone(effective);
    for (const k of EFF_KEYS) d[k] = '';
    d.nextReviewDate = '';
    const g = engine.calculateGrade(d);
    assert.equal(g.effectivenessBand, 'not-yet-assessed');
    assert.equal(g.wellbeingRiskBand, '');
    assert.equal(g.nextStepUrgency, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-EFFECT-NOT-ASSESSED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-WELL-UNANSWERED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-NEXT-UNANSWERED'));
  }

  // Remaining barriers reported: R-WELL-BARRIERS (caution); no nextReviewDate with ok/caution -> R-NEXT-NONE.
  {
    const d = clone(effective);
    d.barriersDetail = 'Quiet room frequently unavailable';
    d.nextReviewDate = '';
    const g = engine.calculateGrade(d);
    assert.equal(g.wellbeingRiskBand, 'caution');
    assert.equal(g.nextStepUrgency, 'none');
    assert.equal(g.recommendation, 'schedule-next-review');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-WELL-BARRIERS'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-NEXT-NONE'));
  }

  // High wellbeing risk without escalation: R-NEXT-HIGH-RISK (adjust-now).
  {
    const d = clone(effective);
    d.wellbeingChange = 'worse';
    d.escalated = false;
    const g = engine.calculateGrade(d);
    assert.equal(g.wellbeingRiskBand, 'high-risk');
    assert.equal(g.nextStepUrgency, 'adjust-now');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-NEXT-HIGH-RISK'));
  }

  // Ineffective adjustments with no OH re-referral and not escalated: seek-occupational-health.
  {
    const d = clone(effective);
    for (const k of EFF_KEYS) d[k] = 'not-in-place';
    d.effectivenessWorkingEnvironment = 'not-working';
    d.occupationalHealthRereferral = false;
    d.escalated = false;
    const g = engine.calculateGrade(d);
    assert.equal(g.effectivenessBand, 'ineffective');
    assert.equal(g.recommendation, 'seek-occupational-health');
  }
};
