'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'complete');
  const grade = engine.assess || engine.calculateHealthCheckGrade;

  // STOMP flag (no indication, not discussed, no review date).
  const stomp = structuredClone(state);
  stomp.medication.psychotropicPrescribed = 'yes';
  stomp.medication.psychotropicIndication = '';
  stomp.medication.stompDiscussed = 'no';
  stomp.medication.psychotropicLastReviewed = '';
  const rStomp = grade(stomp);
  assert.ok(rStomp.flags.some((f) => f.id === 'F-STOMP-001'));

  // Dysphagia, constipation, and unaddressed physical-health risk flags.
  const phys = structuredClone(state);
  phys.physical.dysphagiaStatus = 'present';
  phys.physical.constipationStatus = 'present';
  phys.physical.bloodPressureStatus = 'raised';
  phys.physical.physicalHealthActions = '';
  const rPhys = grade(phys);
  assert.ok(rPhys.flags.some((f) => f.id === 'F-DYSPHAGIA-RISK-001'));
  assert.ok(rPhys.flags.some((f) => f.id === 'F-CONSTIPATION-RISK-001'));
  assert.ok(rPhys.flags.some((f) => f.id === 'F-UNADDRESSED-PHYSICAL-HEALTH-001'));

  // Missing screening uptake and reasonable adjustments not recorded.
  const screenAdj = structuredClone(state);
  screenAdj.screening.cancerScreeningStatus = 'not-recorded';
  screenAdj.screening.immunisationStatus = 'not-recorded';
  screenAdj.adjustments.reasonableAdjustmentsRecorded = 'no';
  const rSA = grade(screenAdj);
  assert.ok(rSA.flags.some((f) => f.id === 'F-MISSING-SCREENING-UPTAKE-001'));
  assert.ok(rSA.flags.some((f) => f.id === 'F-REASONABLE-ADJUSTMENTS-NOT-RECORDED-001'));
};
