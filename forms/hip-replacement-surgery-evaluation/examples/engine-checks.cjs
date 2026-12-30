'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'continue-conservative-gate-overrides-candidate');

  // Conservative measures exhausted = yes -> candidate (OHS 26 <= 29, KL 2 >= 2).
  const candidate = structuredClone(state);
  candidate.conservative.conservativeMeasuresExhausted = 'yes';
  const rCand = engine.calculateHipEvaluation(candidate);
  assert.equal(rCand.computedCandidacy, 'candidate');

  // Conservative measures unanswered -> incomplete candidacy + F-INCOMPLETE-001.
  const noCons = structuredClone(state);
  noCons.conservative.conservativeMeasuresExhausted = '';
  const rNoCons = engine.calculateHipEvaluation(noCons);
  assert.equal(rNoCons.computedCandidacy, '');
  assert.ok(rNoCons.flags.some((f) => f.flagId === 'F-INCOMPLETE-001'));

  // Not indicated via OHS >= 40 and via KL <= 1.
  const highOhs = structuredClone(candidate);
  for (const k of Object.keys(highOhs.ohs)) highOhs.ohs[k] = 4;
  assert.equal(engine.calculateHipEvaluation(highOhs).computedCandidacy, 'not-indicated');

  const lowKl = structuredClone(candidate);
  lowKl.imaging.kellgrenLawrenceGrade = 1;
  assert.equal(engine.calculateHipEvaluation(lowKl).computedCandidacy, 'not-indicated');

  // Paediatric patient (< 16) raises F-PAEDIATRIC-001.
  const paed = structuredClone(candidate);
  paed.patient.birthDate = '2016-04-12';
  assert.ok(engine.calculateHipEvaluation(paed).flags.some((f) => f.flagId === 'F-PAEDIATRIC-001'));

  // Display text helpers.
  assert.equal(engine.ohsTotalText({ ohsTotal: 26, ohsHighestPossible: 26 }), '26 / 48');
  assert.equal(engine.ohsTotalText({ ohsTotal: null, ohsHighestPossible: 48 }), 'Incomplete');
  assert.equal(engine.ohsTotalText({ ohsTotal: null, ohsHighestPossible: 30 }), 'At most 30 / 48');
  assert.equal(engine.ohsCategoryText({ ohsCategory: 'moderate', provisional: false }), 'Moderate (20–29)');
  assert.equal(engine.ohsCategoryText({ ohsCategory: 'moderate', provisional: true }), 'At least Moderate (20–29) (provisional)');

  if (side === 'html') {
    assert.equal(engine.titleCase('mild-to-moderate'), 'Mild To Moderate');
  }
};
