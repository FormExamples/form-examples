'use strict';

const assert = require('node:assert/strict');

function dobYearsAgo(years) {
  const now = new Date();
  const y = now.getUTCFullYear() - years;
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(Math.min(now.getUTCDate(), 28)).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

module.exports = function check(engine, personas) {
  // Myxoedema (confirmed) + diabetes-insipidus/hypoparathyroidism/myasthenia-gravis + continuing physical disability confirmed.
  {
    const d = structuredClone(personas[0].state);
    d.conditions = [
      'myxoedema',
      'diabetes-insipidus-or-hypopituitarism',
      'hypoparathyroidism',
      'myasthenia-gravis',
      'continuing-physical-disability'
    ];
    d.myxoedemaThyroidReplacement = 'yes';
    d.cannotLeaveHomeUnaided = 'yes';
    d.disabilityPermanent = 'yes';
    const r = engine.evaluateFp92a(d);
    assert.equal(r.outcome, 'eligible');
    assert.equal(r.eligibleConditions.length, 5);
  }

  // Continuing physical disability needing detail (unanswered).
  {
    const d = structuredClone(personas[0].state);
    d.conditions = ['continuing-physical-disability'];
    d.cannotLeaveHomeUnaided = '';
    d.disabilityPermanent = '';
    const r = engine.evaluateFp92a(d);
    assert.equal(r.outcome, 'requires-clarification');
  }

  // Temporary physical disability (excluded) -> ineligible + FLAG-TEMPORARY-DISABILITY.
  {
    const d = structuredClone(personas[0].state);
    d.conditions = ['continuing-physical-disability'];
    d.cannotLeaveHomeUnaided = 'yes';
    d.disabilityPermanent = 'no';
    const r = engine.evaluateFp92a(d);
    assert.equal(r.outcome, 'ineligible');
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-TEMPORARY-DISABILITY'));
  }

  // Complete form with no qualifying conditions selected -> ineligible.
  {
    const d = structuredClone(personas[0].state);
    d.conditions = [];
    const r = engine.evaluateFp92a(d);
    assert.equal(r.outcome, 'ineligible');
  }

  // Age 60+ -> age-exemption redirect + FLAG-AGE-EXEMPTION-60-PLUS.
  {
    const d = structuredClone(personas[0].state);
    d.patientBirthDate = dobYearsAgo(65);
    const r = engine.evaluateFp92a(d);
    assert.equal(r.redirectTo, 'age-exemption');
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-AGE-EXEMPTION-60-PLUS'));
  }

  // Age under 16 -> FLAG-AGE-EXEMPTION-UNDER-16.
  {
    const d = structuredClone(personas[0].state);
    d.patientBirthDate = dobYearsAgo(10);
    const r = engine.evaluateFp92a(d);
    assert.equal(r.redirectTo, 'age-exemption');
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-AGE-EXEMPTION-UNDER-16'));
  }

  // Age 17 in full-time education -> FLAG-AGE-EXEMPTION-16-18-EDUCATION.
  {
    const d = structuredClone(personas[0].state);
    d.patientBirthDate = dobYearsAgo(17);
    d.fullTimeEducation = 'yes';
    const r = engine.evaluateFp92a(d);
    assert.equal(r.redirectTo, 'age-exemption');
    assert.ok(r.additionalFlags.some((f) => f.id === 'FLAG-AGE-EXEMPTION-16-18-EDUCATION'));
  }
};
