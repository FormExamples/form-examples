'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'mild');
  const check = flagCases(engine.detectAdditionalFlags, state);

  check({ medicalReview: { hasEpilepsy: 'yes', seizuresPerMonth: 5 } }, 'critical:EPI-001');
  check({ medicalReview: { takesPsychotropic: 'yes', stompReviewDone: 'no' } }, 'high:STOMP-001');
  check({ medicalReview: { takesPsychotropic: 'yes', stompReviewDone: 'yes' } }, 'low:STOMP-002');
  check({ physicalExamination: { bmi: 33 } }, 'medium:BMI-002');
  check({ physicalExamination: { bloodPressureSystolic: 148 } }, 'medium:BP-001');
  check({ physicalExamination: { visionChecked: 'no' } }, 'medium:SCREEN-001');
  check({ physicalExamination: { hearingChecked: 'no' } }, 'medium:SCREEN-002');
  check({ physicalExamination: { dentalChecked: 'no' } }, 'low:SCREEN-003');
  check({ physicalExamination: { vaccinationsUpToDate: 'no' } }, 'medium:SCREEN-004');
  check({ physicalExamination: { cervicalScreening: 'no' } }, 'medium:SCREEN-005');
  check({ physicalExamination: { breastScreening: 'no' } }, 'medium:SCREEN-006');
  check({ physicalExamination: { bowelScreening: 'no' } }, 'medium:SCREEN-007');
  check({ behaviouralConcerns: { selfInjurious: 'yes', hasBehaviourSupportPlan: 'yes' } }, 'high:BEH-001');
  check({ behaviouralConcerns: { aggression: 'yes', hasBehaviourSupportPlan: 'yes' } }, 'high:BEH-002');
  check({ behaviouralConcerns: { absconding: 'yes' } }, 'high:BEH-003');
  check({ behaviouralConcerns: { sexualisedBehaviour: 'yes' } }, 'high:BEH-004');
  check({ behaviouralConcerns: { propertyDamage: 'yes', hasBehaviourSupportPlan: 'no' } }, 'high:BEH-005');
  check({ communicationNeeds: { needsInterpreter: 'yes', interpreterLanguage: 'Urdu' } }, 'medium:COMM-002');
  check({ reasonableAdjustments: { flagOnRecord: 'no' } }, 'medium:ADJ-001');

  if (side === 'html') {
    assert.equal(engine.levelScore(''), 0);
    for (const [sev, label, css] of [
      ['mild', 'Mild Learning Disability', 'sev-mild'],
      ['moderate', 'Moderate Learning Disability', 'sev-moderate'],
      ['severe', 'Severe Learning Disability', 'sev-severe'],
      ['profound', 'Profound Learning Disability', 'sev-profound'],
      ['', 'Incomplete', '']
    ]) {
      assert.equal(engine.severityLabel(sev), label);
      assert.equal(engine.severityClass(sev), css);
      assert.equal(typeof engine.severityDescription(sev), 'string');
    }
    assert.equal(engine.severityDisplay({ severityCategory: 'moderate', provisional: false }), 'Moderate Learning Disability');
    assert.equal(engine.severityDisplay({ severityCategory: 'moderate', provisional: true }), 'At least: Moderate Learning Disability');
    assert.equal(engine.adaptiveScoreDisplay({ adaptiveScore: 1.5, minimumScore: 1.5 }), '1.50 / 3');
    assert.equal(engine.adaptiveScoreDisplay({ adaptiveScore: null, minimumScore: 1.2 }), 'at least 1.20 / 3 (incomplete)');
  }
};
