'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'mild-e4v5m6');

  // Direct scoreFor lookup.
  assert.equal(engine.scoreFor(engine.eyeOptions, 'spontaneous'), 4);
  assert.equal(engine.scoreFor(engine.eyeOptions, ''), null);

  // Intubated verbal-NT ("T" convention) + all components NT.
  const intubated = structuredClone(state);
  intubated.confounders.intubated = 'yes';
  intubated.eye.eyeResponse = 'to-sound';
  intubated.verbal.verbalResponse = 'NT';
  intubated.motor.motorResponse = 'localising';
  const gIntubated = engine.calculateGcsGrade(intubated);
  assert.equal(gIntubated.totalScore, null);
  assert.equal(gIntubated.breakdown, 'E3 V-NT M5');
  assert.equal(gIntubated.totalDisplay, '8T');
  assert.ok(gIntubated.firedRules.some((r) => r.id === 'R-VERBAL-NOT-TESTABLE-01'));
  const fIntubated = engine.detectFlaggedIssues(intubated, gIntubated);
  assert.deepEqual(fIntubated.map((f) => f.id), ['F-UNTESTABLE-COMPONENT-001']);

  const allNt = structuredClone(state);
  allNt.eye.eyeResponse = 'NT';
  allNt.verbal.verbalResponse = 'NT';
  allNt.motor.motorResponse = 'NT';
  const gAllNt = engine.calculateGcsGrade(allNt);
  const fAllNt = engine.detectFlaggedIssues(allNt, gAllNt);
  assert.match(fAllNt[0].description, /eye, verbal, motor/);

  // Deteriorating GCS: total fall >= 2.
  const dropTotal = structuredClone(state);
  dropTotal.eye.eyeResponse = 'to-sound';
  dropTotal.verbal.verbalResponse = 'confused';
  dropTotal.motor.motorResponse = 'localising';
  dropTotal.trend.previousTotal = 15;
  const gDropTotal = engine.calculateGcsGrade(dropTotal);
  const fDropTotal = engine.detectFlaggedIssues(dropTotal, gDropTotal);
  assert.deepEqual(fDropTotal.map((f) => f.id), ['F-DETERIORATING-001']);

  // Falling motor score with stable total (< 2 drop): fires both deteriorating and falling-motor.
  const motorDrop = structuredClone(state);
  motorDrop.motor.motorResponse = 'localising';
  motorDrop.trend.previousTotal = 15;
  motorDrop.trend.previousMotorScore = 6;
  const gMotorDrop = engine.calculateGcsGrade(motorDrop);
  assert.equal(gMotorDrop.totalScore, 14);
  const fMotorDrop = engine.detectFlaggedIssues(motorDrop, gMotorDrop);
  assert.deepEqual(fMotorDrop.map((f) => f.id), ['F-DETERIORATING-001', 'F-FALLING-MOTOR-001']);
};
