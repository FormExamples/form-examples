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

  // Plausible pairing (hearing-loss + speech-audiometry) -> may-be-appropriate (5).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'hearing-loss';
        d.request.testType = 'speech-audiometry';
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-HEARING-LOSS-PLAUSIBLE'));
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

  // Routine urgency + mismatched test -> inappropriate request sets moderate priority.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'hearing-loss';
        d.request.testType = 'hearing-aid-assessment';
        d.triage.urgency = 'routine';
      })
    );
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.equal(g.triageTier, 'routine');
    assert.equal(g.priorityBand, 'moderate');
    assert.equal(g.recommendation, 'query-referrer');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PRIORITY-URGENT-OR-INAPPROPRIATE'));
  }

  // Sudden onset with blank onsetWithinDays -> urgent (not emergency) + F-SUDDEN-SNHL-001 + F-UNANSWERED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.symptoms.suddenOnset = true;
        d.symptoms.onsetWithinDays = '';
      })
    );
    assert.equal(g.triageTier, 'urgent');
    assert.equal(g.priorityBand, 'moderate');
    assert.equal(g.provisional, true);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-URGENCY-SUDDEN-SNHL-URGENT'));
    const snhl = g.flags.find((f) => f.flagId === 'F-SUDDEN-SNHL-001');
    assert.ok(snhl);
    assert.match(snhl.suggestedAction, /2 weeks/);
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Exercise appropriatenessBand helper across all three bands.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'usually-appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'usually-not-appropriate');
  }
};
