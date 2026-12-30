'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'stable-nyha-2');
  // Base with bloodsDate filled so monitoring flag is clear.
  const base = structuredClone(state);
  base.investigations.bloodsDate = '2026-08-01';

  // HFrEF ('reduced') optimised (all 4 prescribed).
  const hfrefOpt = structuredClone(base);
  hfrefOpt.diagnosis.heartFailureType = 'reduced';
  const rOpt = engine.gradeReview(hfrefOpt);
  assert.equal(rOpt.medicationOptimisation.status, 'optimised');
  assert.equal(rOpt.medicationOptimisation.indicatedPillars, 4);
  assert.equal(rOpt.medicationOptimisation.prescribedPillars, 4);

  // HFrEF partial (1 missing -> medium gap).
  const hfrefPartial = structuredClone(hfrefOpt);
  hfrefPartial.medication.mraStatus = 'not-prescribed';
  const rPart = engine.gradeReview(hfrefPartial);
  assert.equal(rPart.medicationOptimisation.status, 'partial');
  assert.ok(rPart.flaggedIssues.some((f) => f.id === 'F-OPTIMISATION-GAP-001' && f.priority === 'medium'));

  // HFrEF suboptimal (contraindicated + not-tolerated + 2 not-prescribed -> high gap).
  const hfrefSub = structuredClone(hfrefOpt);
  hfrefSub.medication.raasInhibitorStatus = 'contraindicated';
  hfrefSub.medication.betaBlockerStatus = 'not-tolerated';
  hfrefSub.medication.mraStatus = 'not-prescribed';
  hfrefSub.medication.sglt2InhibitorStatus = 'not-prescribed';
  const rSub = engine.gradeReview(hfrefSub);
  assert.equal(rSub.medicationOptimisation.status, 'suboptimal');
  assert.ok(rSub.flaggedIssues.some((f) => f.id === 'F-OPTIMISATION-GAP-001' && f.priority === 'high'));

  // HFpEF ('preserved') indicates SGLT2i only.
  const hfpef = structuredClone(base);
  hfpef.diagnosis.heartFailureType = 'preserved';
  const rHfpef = engine.gradeReview(hfpef);
  assert.equal(rHfpef.medicationOptimisation.indicatedPillars, 1);
  assert.equal(rHfpef.medicationOptimisation.status, 'optimised');

  // Fluid domain satisfied via raisedJvp alone + partial reviewStatus (5/6 domains -> F-INCOMPLETE-001).
  const partialReview = structuredClone(base);
  partialReview.fluid.weightKg = null;
  partialReview.fluid.peripheralOedema = '';
  partialReview.fluid.raisedJvp = 'no';
  partialReview.vaccinations.influenzaVaccination = '';
  const rPartial = engine.gradeReview(partialReview);
  assert.equal(rPartial.reviewStatus, 'partial');
  assert.ok(rPartial.flaggedIssues.some((f) => f.id === 'F-INCOMPLETE-001'));

  // Hyperkalaemia, hypokalaemia, and renal impairment flags.
  const hyperK = structuredClone(base);
  hyperK.investigations.potassium = 5.9;
  assert.ok(engine.gradeReview(hyperK).flaggedIssues.some((f) => f.id === 'F-HYPERKALAEMIA-001'));

  const hypoK = structuredClone(base);
  hypoK.investigations.potassium = 3.2;
  assert.ok(engine.gradeReview(hypoK).flaggedIssues.some((f) => f.id === 'F-HYPOKALAEMIA-001'));

  const lowEgfr = structuredClone(base);
  lowEgfr.investigations.egfr = 24;
  assert.ok(engine.gradeReview(lowEgfr).flaggedIssues.some((f) => f.id === 'F-RENAL-IMPAIRMENT-001'));
};
