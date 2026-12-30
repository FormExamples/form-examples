'use strict';

const assert = require('node:assert/strict');

module.exports = function check(engine, personas) {
  // Witnesses not present + both witnesses relatives (no unrelated witness in CA) +
  // contradictory wishes (want-all + refuse CPR) + POLST in-place without serious illness.
  {
    const d = structuredClone(personas[0].state);
    d.execution.witnessesPresent = 'no';
    d.execution.witness1IsRelative = 'yes';
    d.execution.witness2IsRelative = 'yes';
    d.wishes.lifeSustainingTreatment = 'want-all';
    d.wishes.cpr = 'refuse';
    d.wishes.seriousIllness = 'no';
    d.wishes.polstStatus = 'in-place';
    const r = engine.gradeDirective(d);
    assert.equal(r.readinessClass, 'execution-risk');
    const flags = engine.detectFlaggedIssues(d);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-HCPOA-009'));
    assert.ok(ids.has('F-HCPOA-010'));
    if (typeof engine.evaluateDirective === 'function') {
      const full = engine.evaluateDirective(d);
      assert.equal(full.readinessClass, 'execution-risk');
    }
  }

  // Notary chosen in a state that does not accept notary alternative (NY).
  {
    const d = structuredClone(personas[1].state);
    d.execution.executionMethod = 'notary';
    d.execution.notaryName = 'A. Notary';
    const r = engine.gradeDirective(d);
    assert.equal(r.readinessClass, 'execution-risk');
  }

  // Notary chosen in a state that accepts notary alternative (CA), but notaryName is missing.
  {
    const d = structuredClone(personas[0].state);
    d.execution.executionMethod = 'notary';
    d.execution.notaryName = '';
    const r = engine.gradeDirective(d);
    assert.equal(r.readinessClass, 'execution-risk');
  }
};
