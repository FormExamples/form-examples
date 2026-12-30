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
  const spd = personas[0].state;

  // Single person discount with 0 counted adults -> likely-ineligible (50% discount message).
  {
    const d = clone(spd);
    d.applicant.status = 'full-time-student';
    const r = engine.validateApplication(d);
    assert.equal(r.eligibilityClass, 'likely-ineligible');
  }

  // All-disregarded discount with a counted adult -> likely-ineligible.
  {
    const d = clone(spd);
    d.claim.claimType = 'all-disregarded-discount';
    const r = engine.validateApplication(d);
    assert.equal(r.eligibilityClass, 'likely-ineligible');
  }

  // Student exemption with zero counted adults and no student on roster -> likely-ineligible.
  {
    const d = clone(spd);
    d.claim.claimType = 'student-exemption';
    d.applicant.status = 'live-in-carer';
    const r = engine.validateApplication(d);
    assert.equal(r.eligibilityClass, 'likely-ineligible');
  }

  // Severe mental impairment with no certificate and no qualifying benefit -> likely-ineligible.
  {
    const d = clone(spd);
    d.claim.claimType = 'severe-mental-impairment';
    d.evidence.smiCertificate = 'no';
    d.evidence.qualifyingBenefit = 'no';
    const r = engine.validateApplication(d);
    assert.equal(r.eligibilityClass, 'likely-ineligible');
  }
};
