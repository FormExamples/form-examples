'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'very-low-risk');

  // Female haemoglobin bands: < 120 gives 1 point, >= 120 gives 0 points.
  const femaleLowHb = structuredClone(state);
  femaleLowHb.identification.sex = 'female';
  femaleLowHb.labs.haemoglobin = 110;
  const r1 = engine.calculateGbsGrade(femaleLowHb);
  assert.equal(r1.haemoglobinPoints, 1);
  assert.equal(r1.gbsScore, 1);
  assert.equal(r1.riskBand, 'low-moderate');

  const femaleNormalHb = structuredClone(state);
  femaleNormalHb.identification.sex = 'female';
  femaleNormalHb.labs.haemoglobin = 125;
  const r2 = engine.calculateGbsGrade(femaleNormalHb);
  assert.equal(r2.haemoglobinPoints, 0);
  assert.equal(r2.gbsScore, 0);
  assert.equal(r2.riskBand, 'very-low');

  // Provisional low-moderate band when an answer is missing but minimumScore is 1-5.
  const provisionalLowMod = structuredClone(state);
  provisionalLowMod.labs.bloodUrea = null;
  provisionalLowMod.clinicalMarkers.melaenaPresent = 'yes';
  const r3 = engine.calculateGbsGrade(provisionalLowMod);
  assert.equal(r3.complete, false);
  assert.equal(r3.provisional, true);
  assert.equal(r3.gbsScore, null);
  assert.equal(r3.riskBand, 'low-moderate');
  assert.match(r3.recommendedManagement, /Provisional:/);
};
