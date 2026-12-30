'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'Complete discharge summary, uncomplicated appendicectomy');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // Self-caring at home with active community referral and no care package -> FLAG-DEST-002.
  check({
    communityCareInstructions: {
      dischargeDestination: 'home',
      careResponsibility: 'self',
      packageOfCareInPlace: 'no',
      districtNurseReferral: 'yes'
    }
  }, 'medium:DEST-002');

  // Length of stay >= 21 days -> FLAG-DATE-002.
  check({
    admissionSummary: {
      admissionDate: '2026-07-01',
      dischargeDate: '2026-08-05'
    }
  }, 'medium:DATE-002');

  if (side === 'svelte') {
    const full = engine.gradeDischarge(state);
    assert.equal(full.completenessLevel, 'complete');
    assert.deepEqual(full.additionalFlags, []);
  }
};
