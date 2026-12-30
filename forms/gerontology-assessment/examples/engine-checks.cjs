'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'Very fit older adult, fully independent');
  const check = flagCases(engine.detectAdditionalFlags, state);

  // Exercise full gradeAssessment wrapper.
  const full = engine.gradeAssessment(state);
  assert.equal(full.cfsScore, 1);
  assert.deepEqual(full.additionalFlags, []);
  assert.ok(typeof full.timestamp === 'string');

  // Timed Up and Go >= 14s, MNA 17-23.5 (at risk), and stage 2 pressure injury (medium priority).
  check({ mobilityFalls: { timedUpAndGo: 16 } }, 'high:FALLS-003');
  check({ nutrition: { mnaScore: 20 } }, 'medium:NUTR-002');
  check({ continenceSkin: { pressureInjuryPresent: 'yes', pressureInjuryStage: '2' } }, 'medium:SKIN-002');
};
