const assert = require('node:assert/strict');

module.exports = (engine, personas, side) => {
  if (side === 'html') {
    const { state } = personas.find((p) => p.name === 'completed-clean-elective');
    state.summary.abandonedReason = 'Cancelled';
    assert.equal(engine.deriveStatus(state), 'abandoned');
    return;
  }
  const draft = engine.createEmptyChecklist();
  assert.equal(engine.isAnythingAnswered(draft), false);
  draft.signOutSpecimensLabelled = 'yes';
  assert.equal(engine.isAnythingAnswered(draft), true);
  assert.equal(engine.computeStatus(draft), 'not-started');
  draft.abandonedReason = 'Cancelled';
  assert.equal(engine.computeStatus(draft), 'abandoned');
};
