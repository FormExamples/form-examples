'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected routine persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible pairing (persistent-cough + bronchoalveolar-lavage) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.procedure = 'bronchoalveolar-lavage';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PERSISTENT-COUGH-PLAUSIBLE'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch (foreign-body + ebus) -> usually-not-appropriate (2) + query-referrer.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'foreign-body';
        d.request.procedure = 'ebus';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-FOREIGN-BODY-MISMATCH'));
  }

  // Unspecified indication + missing clinical question + missing imaging findings.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.clinicalQuestion = '';
        d.symptoms.imagingFindings = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-MISSING-INDICATION-001'));
    assert.ok(flagIds.has('F-MISSING-CLINICAL-QUESTION-001'));
    assert.ok(flagIds.has('F-MISSING-IMAGING-001'));
  }

  // Low platelets (<50) + oxygen-dependent (hypoxia) + ASA IV -> high risk + flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.bleeding.plateletCount = 35;
        d.procedural.oxygenDependent = true;
        d.procedural.asaGrade = 'IV';
      })
    );
    assert.equal(g.riskBand, 'high');
    const flagIds = new Set(g.flags.map((f) => f.flagId));
    assert.ok(flagIds.has('F-HIGH-BLEEDING-RISK-PLATELETS-001'));
    assert.ok(flagIds.has('F-HYPOXIA-001'));
    assert.ok(flagIds.has('F-ASA-IV-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};
