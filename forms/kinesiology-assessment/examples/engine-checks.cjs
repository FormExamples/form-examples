'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state } = personas.find((p) => p.name === 'low-risk');
  assert.deepEqual(engine.detectAdditionalFlags(state), []);

  // Significant asymmetry (diff > 1).
  const asym = structuredClone(state);
  asym.fmsPatterns.hurdleStep.leftScore = 3;
  asym.fmsPatterns.hurdleStep.rightScore = 1;
  assert.ok(
    engine.detectAdditionalFlags(asym).some((f) => f.id === 'FLAG-ASYMMETRY-HURDLE-STEP' && f.priority === 'high')
  );

  // Trunk flexion clearing test pain.
  const flex = structuredClone(state);
  flex.fmsPatterns.clearingTests.trunkFlexionClearingPain = true;
  assert.ok(engine.detectAdditionalFlags(flex).some((f) => f.id === 'FLAG-CLEARING-TRUNK-FLEX'));

  // Severe current pain.
  const pain = structuredClone(state);
  pain.movementHistory.currentPain = 'severe';
  pain.movementHistory.currentPainDetails = 'Acute lumbar spasm';
  assert.ok(engine.detectAdditionalFlags(pain).some((f) => f.id === 'FLAG-CURRENT-PAIN'));
};
