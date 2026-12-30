'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

module.exports = function check(engine) {
  const fit = personas[0].state;

  // Clinician override + all occupational-health flags + unanswered safety-critical role with adjustment.
  {
    const d = clone(fit);
    d.job.safetyCritical = '';
    d.adjustments.noWorkingAtHeight = true;
    d.adjustments.workstationReviewRequired = 'no';
    d.diagnosis.workplaceCause = 'yes';
    d.diagnosis.riddorReference = '';
    d.diagnosis.mechanism = 'mental-health';
    d.phasedReturn.applicable = 'yes';
    d.phasedReturn.targetFullHoursDate = '';
    d.fitness.clinicianConfidence = 'low';
    d.followUp.reviewDate = '';
    d.signOff.clinicianOverride = 'yes';
    d.signOff.overrideOutcome = 'may-be-fit';

    const r = engine.calculateReturnToWork(d);
    assert.equal(r.overridden, true);
    assert.equal(r.fitnessStatement, 'may-be-fit');
    const ids = r.additionalFlags.map((f) => f.id);
    for (const expected of [
      'FLAG-RIDDOR-001',
      'FLAG-MH-001',
      'FLAG-PHASED-001',
      'FLAG-RA-001',
      'FLAG-CONF-001',
      'FLAG-INCOMPLETE-001'
    ]) {
      assert.ok(ids.includes(expected), `missing ${expected}`);
    }
  }

  // Pregnancy-related absence without MAT B1 / prior certificate reference triggers FLAG-MAT-001.
  {
    const d = clone(fit);
    d.diagnosis.mechanism = 'pregnancy-related';
    d.absence.priorMed3Ref = '';
    const r = engine.calculateReturnToWork(d);
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-MAT-001'));
  }

  // May-be-fit with no phased return and no adjustments flags missing workplace adjustments.
  {
    const d = clone(fit);
    d.fitness.outcome = 'may-be-fit';
    d.phasedReturn.applicable = 'no';
    const r = engine.calculateReturnToWork(d);
    assert.equal(r.restrictionPriority, '');
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-INCOMPLETE-001' && f.message.includes('workplace adjustments')));
  }
};
