'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'Satisfactory OKS, surgery not indicated');

  // Unanswered conservativeMeasuresExhausted -> incomplete candidacy.
  const noCons = structuredClone(state);
  noCons.conservative.conservativeMeasuresExhausted = '';
  assert.equal(engine.calculateKneeEvaluation(noCons).computedCandidacy, '');

  // OKS < 40 (32) with every compartment KL <= 1 -> not-indicated via KL branch.
  const lowKl = structuredClone(state);
  lowKl.oks.oksPainSeverity = 2;
  lowKl.oks.oksWashingAndDrying = 2;
  lowKl.oks.oksTransport = 2;
  lowKl.oks.oksWalkingDistance = 2;
  lowKl.oks.oksStandingFromChair = 2;
  lowKl.oks.oksLimping = 2;
  assert.equal(engine.calculateKneeEvaluation(lowKl).computedCandidacy, 'not-indicated');

  // Incomplete OKS where KL >= 2 and lowestTotal < 30 -> incomplete candidacy ''.
  const incOks = structuredClone(lowKl);
  incOks.imaging.kellgrenLawrenceGradeMedial = 2;
  incOks.oks.oksKneeling = null;
  incOks.oks.oksNightPainFrequency = null;
  incOks.oks.oksPainInterferingWithWork = null;
  assert.equal(engine.calculateKneeEvaluation(incOks).computedCandidacy, '');

  // Missing KL grades with OKS 32 -> mdt-review (missing KL branch).
  const noKl = structuredClone(lowKl);
  noKl.imaging.kellgrenLawrenceGradeMedial = null;
  noKl.imaging.kellgrenLawrenceGradeLateral = null;
  noKl.imaging.kellgrenLawrenceGradePatellofemoral = null;
  assert.equal(engine.calculateKneeEvaluation(noKl).computedCandidacy, 'mdt-review');

  // Surgical recommendation with conservative measures not exhausted + paediatric flag.
  const flagged = structuredClone(state);
  flagged.plan.planRecommendation = 'total-knee-replacement';
  flagged.conservative.conservativeMeasuresExhausted = 'no';
  flagged.patient.birthDate = '2016-03-14';
  const flagIds = engine.calculateKneeEvaluation(flagged).flags.map((f) => f.flagId);
  assert.ok(flagIds.includes('F-CONSERVATIVE-TREATMENT-NOT-EXHAUSTED-001'));
  assert.ok(flagIds.includes('F-PAEDIATRIC-001'));

  // Display text helpers.
  assert.equal(engine.oksTotalText({ oksTotal: 32, oksHighestPossible: 32 }), '32 / 48');
  assert.equal(engine.oksTotalText({ oksTotal: null, oksHighestPossible: 48 }), 'Incomplete');
  assert.equal(engine.oksTotalText({ oksTotal: null, oksHighestPossible: 30 }), 'At most 30 / 48');
  assert.equal(engine.oksCategoryText({ finalOksCategory: 'moderate', provisional: false }), 'Moderate (20–29)');
  assert.equal(engine.oksCategoryText({ finalOksCategory: 'moderate', provisional: true }), 'At least Moderate (20–29) (provisional)');
};
