'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Direct helper checks for exported LOCS/acuity utilities.
  if (typeof engine.titleCase === 'function') {
    assert.equal(engine.titleCase('urgent-referral'), 'Urgent Referral');
  }
  if (typeof engine.worseSeverity === 'function') {
    assert.equal(engine.worseSeverity('mild', 'severe'), 'severe');
    assert.equal(engine.worseSeverity('severe', 'mild'), 'severe');
  }
  if (typeof engine.acuity6_12OrBetterBothEyes === 'function') {
    assert.equal(
      engine.acuity6_12OrBetterBothEyes({
        bestCorrectedVaLogmarRight: 0.1,
        bestCorrectedVaLogmarLeft: 0.2
      }),
      true
    );
    assert.equal(
      engine.acuity6_12OrBetterBothEyes({
        bestCorrectedVaLogmarRight: 0.5,
        bestCorrectedVaLogmarLeft: 0.2
      }),
      false
    );
  }

  // Diabetic retinopathy suspected + birthday later in the year than assessmentDate (age decrement branch).
  const s = structuredClone(base.state);
  s.patient.birthDate = '1958-11-20';
  s.clinician.assessmentDate = '2026-08-25';
  s.differential.diabeticRetinopathySuspected = 'yes';
  const g = engine.calculateCataractEvaluation(s);
  assert.ok(g.flags.some((f) => f.flagId === 'F-COMPETING-PATHOLOGY-SUSPECTED-001'));
  assert.equal(g.computedSurgicalCandidacy, 'urgent-referral');
};
