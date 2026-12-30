'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'complete-all-ten-sections-populated');
  const base = structuredClone(state);
  base.medicalDevices = [];
  assert.deepEqual(engine.detectAdditionalFlags(base), []);

  function check(mutate, ...expected) {
    const s = structuredClone(base);
    mutate(s);
    const actual = engine.detectAdditionalFlags(s).map((f) => f.priority + ':' + f.id).sort();
    assert.deepEqual(actual, expected.sort());
  }

  check((s) => {
    s.allergiesIntolerances = [{ substance: 'Penicillin', reaction: 'Anaphylaxis', severity: 'severe', criticality: 'high' }];
  }, 'critical:FLAG-ALLERGY-HIGH-0');
  check((s) => { s.patientDemographics.givenName = ''; }, 'high:FLAG-PT-001');
  check((s) => { s.patientDemographics.dateOfBirth = ''; }, 'high:FLAG-PT-002');
  check((s) => { s.patientDemographics.country = ''; }, 'low:FLAG-PT-004');
  check((s) => { s.patientDemographics.preferredLanguage = ''; }, 'low:FLAG-PT-005');
  check((s) => { s.authoringClinician.authoringStatus = 'draft'; }, 'medium:FLAG-AUTH-001');
  check((s) => { s.authoringClinician.signoffDate = ''; }, 'medium:FLAG-AUTH-003');
  check((s) => { s.problemList = []; }, 'high:FLAG-CLIN-001');
  check((s) => { s.medicationSummary = []; }, 'high:FLAG-CLIN-002');
  check((s) => { s.allergiesIntolerances = []; }, 'high:FLAG-CLIN-003');
  check((s) => { s.immunisations = []; }, 'medium:FLAG-CLIN-004');
  check((s) => { s.procedures = []; }, 'medium:FLAG-CLIN-005');
  check((s) => { s.resultsInvestigations = []; }, 'medium:FLAG-CLIN-006');
  check((s) => { s.advanceDirectives.dnrInPlace = 'yes'; }, 'high:FLAG-AD-001');
  check((s) => { s.advanceDirectives.livingWillInPlace = 'yes'; }, 'medium:FLAG-AD-002');

  if (side === 'html') {
    for (const [level, label, css] of [
      ['complete', 'Complete', 'completeness-complete'],
      ['partial', 'Partial', 'completeness-partial'],
      ['incomplete', 'Incomplete', 'completeness-incomplete'],
      ['', '', '']
    ]) {
      assert.equal(engine.completenessLevelLabel(level), label);
      assert.equal(engine.completenessLevelClass(level), css);
    }
  }
};
