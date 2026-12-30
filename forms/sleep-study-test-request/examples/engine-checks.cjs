'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const routine = personas[0];
  assert.ok(routine, 'expected baseline persona');

  const clone = (mut) => {
    const s = structuredClone(routine.state);
    mut(s);
    return s;
  };

  // Plausible pairing (suspected-osa + overnight-oximetry) with neither Epworth nor STOP-BANG -> R-APPROP-OSA-NO-EVIDENCE + unanswered STOP-BANG.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'suspected-osa';
        d.request.studyType = 'overnight-oximetry';
        d.scores.epworthScore = null;
        d.scores.stopBangScore = null;
      })
    );
    assert.equal(g.appropriatenessScore, 4);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-SUSPECTED-OSA-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OSA-NO-EVIDENCE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // "other" indication -> may-be-appropriate (5) + R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Unspecified indication -> R-APPROP-UNSPECIFIED + F-MISSING-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
  }
};
