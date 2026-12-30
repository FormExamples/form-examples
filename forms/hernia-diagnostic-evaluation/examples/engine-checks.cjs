'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'routine-reducible-indirect-inguinal-hernia');

  // Soon urgency via pain score > 4.
  const soonPain = structuredClone(state);
  soonPain.history.painScore0To10 = 6;
  const rSoonPain = engine.calculateHerniaEvaluation(soonPain);
  assert.equal(rSoonPain.computedUrgency, 'soon');
  assert.equal(rSoonPain.recommendation, 'elective-repair-referral');

  // Soon urgency via EHS size grade 3 (pain <= 4).
  const soonSize = structuredClone(state);
  soonSize.classification.ehsSizeGrade = '3';
  const rSoonSize = engine.calculateHerniaEvaluation(soonSize);
  assert.equal(rSoonSize.computedUrgency, 'soon');
  assert.ok(rSoonSize.firedRules.some((r) => r.ruleId === 'R-CLASSIFICATION-EHS-GRADE-3'));

  // Incarcerated hernia with incomplete red-flag screen -> provisional urgent + incarceration-risk.
  const incarc = structuredClone(state);
  incarc.reducibility.reducibilityStatus = 'incarcerated';
  incarc.redFlags.redFlagFever = '';
  const rIncarc = engine.calculateHerniaEvaluation(incarc);
  assert.equal(rIncarc.computedUrgency, 'urgent');
  assert.equal(rIncarc.provisional, true);
  assert.ok(rIncarc.firedRules.some((r) => r.ruleId === 'R-REDUCIBILITY-INCARCERATED'));
  assert.ok(rIncarc.flags.some((f) => f.flagId === 'F-INCARCERATION-RISK-001'));

  // Atypical presentation (inconclusive imaging).
  const atyp = structuredClone(state);
  atyp.imaging.ultrasoundPerformed = 'yes';
  atyp.imaging.ultrasoundFindings = 'inconclusive';
  assert.ok(engine.calculateHerniaEvaluation(atyp).flags.some((f) => f.flagId === 'F-ATYPICAL-PRESENTATION-001'));

  // Occult hernia suspected (negative palpation without imaging).
  const occult = structuredClone(state);
  occult.palpation.palpableMass = 'no';
  assert.ok(engine.calculateHerniaEvaluation(occult).flags.some((f) => f.flagId === 'F-OCCULT-HERNIA-SUSPECTED-001'));

  // Recurrent hernia, paediatric patient, pregnancy.
  const extra = structuredClone(state);
  extra.history.priorHerniaRepair = 'yes';
  extra.history.priorHerniaRepairSite = 'Left inguinal';
  extra.patient.birthDate = '2016-06-15';
  extra.riskFactors.riskPregnancy = 'yes';
  const extraFlags = engine.calculateHerniaEvaluation(extra).flags.map((f) => f.flagId);
  assert.ok(extraFlags.includes('F-RECURRENT-HERNIA-001'));
  assert.ok(extraFlags.includes('F-PAEDIATRIC-001'));
  assert.ok(extraFlags.includes('F-PREGNANCY-001'));

  // Display helpers on both stacks.
  assert.equal(engine.urgencyDisplay(rSoonPain, 'soon'), 'Soon (elective referral)');
  assert.equal(engine.urgencyDisplay(rIncarc, 'urgent'), 'At least: Urgent');
  assert.equal(engine.redFlagDisplay({ anyRedFlag: true, redFlagScreenComplete: true }), 'Yes');
  assert.equal(engine.redFlagDisplay({ anyRedFlag: false, redFlagScreenComplete: true }), 'No');
  assert.equal(engine.redFlagDisplay({ anyRedFlag: false, redFlagScreenComplete: false }), 'Incomplete');
  assert.equal(engine.recommendationDisplay('watchful-waiting'), 'Watchful waiting');
  assert.equal(engine.recommendationDisplay(''), 'Incomplete');
};
