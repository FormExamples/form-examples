'use strict';

const assert = require('node:assert/strict');
const flagCases = require('../../../bin/lib/assert-flags.cjs');

module.exports = (engine, personas, side) => {
  const { state } = personas.find((p) => p.name === 'no-handicap');
  const check = flagCases(engine.detectAdditionalFlags, state);

  if (side === 'html') {
    const g = engine.gradeHHIES(state);
    assert.equal(g.score, 4);
    assert.equal(g.severity, 'No handicap');
  }

  check({ hearingHistory: { onsetType: 'sudden' } }, 'high:SUDDEN-001');
  check({ hearingHistory: { affectedEar: 'left' } }, 'high:UNILATERAL-001');
  check({ hearingHistory: { vertigo: 'yes' } }, 'high:VERTIGO-001');
  check({ hearingHistory: { earSurgery: 'yes' } }, 'medium:SURGERY-001');
  check({ hearingHistory: { ototoxicMedications: 'yes' } }, 'medium:OTOTOXIC-001');
  check({ audiogramResults: { leftPTA: 60, rightPTA: 30 } }, 'high:ASYMMETRIC-001');
  check({
    demographics: { dateOfBirth: '1985-01-01' },
    audiogramResults: { leftPTA: 45, rightPTA: 45 }
  }, 'medium:YOUNG-LOSS-001');
  check({ audiogramResults: { leftWordRecognition: 40 } }, 'high:WORD-RECOG-001');
  check({ earExamination: { cerumenLeft: 'yes', cerumenRight: 'yes' } }, 'low:CERUMEN-001');
  check({ hearingHistory: { noiseExposure: 'yes' } }, 'low:NOISE-001');
};
