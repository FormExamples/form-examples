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

  // Plausible pairing (heart-failure + stress-echo) + severe symptomatic valve + acute heart failure + raised NT-proBNP (>2000).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.echoType = 'stress-echo';
        d.redFlags.severeSymptomaticValve = true;
        d.redFlags.acuteHeartFailure = true;
        d.investigations.bnpOrNtProbnp = 2600;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.equal(g.triageTier, 'emergency');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-HEART-FAILURE-PLAUSIBLE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SEVERE-SYMPTOMATIC-VALVE-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ACUTE-HEART-FAILURE-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RAISED-BNP-001'));
  }

  // "other" indication + duplicate recent echo (30 days ago).
  {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
        d.request.previousEcho = 'transthoracic-tte';
        d.request.previousEchoDate = thirtyDaysAgo;
      })
    );
    assert.equal(g.appropriatenessScore, 5);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-DUPLICATE-RECENT-ECHO-001'));
  }

  // Mismatch pairing (endocarditis + stress-echo) -> rarely-appropriate (2) + F-RARELY-APPROPRIATE-INDICATION-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'endocarditis';
        d.request.echoType = 'stress-echo';
      })
    );
    assert.equal(g.appropriatenessScore, 2);
    assert.equal(g.appropriatenessBand, 'rarely-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-ENDOCARDITIS-MISMATCH'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-RARELY-APPROPRIATE-INDICATION-001'));
  }

  // Heart failure with missing NT-proBNP -> priority band withheld + F-UNANSWERED-001.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.investigations.bnpOrNtProbnp = null;
      })
    );
    assert.equal(g.priorityBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PRIORITY-INCOMPLETE'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-UNANSWERED-001'));
  }

  // Unspecified indication + missing clinical question.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.request.clinicalQuestion = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-CLINICAL-QUESTION-001'));
  }

  // Appropriateness band helper thresholds.
  if (typeof engine.appropriatenessBand === 'function') {
    assert.equal(engine.appropriatenessBand(8), 'appropriate');
    assert.equal(engine.appropriatenessBand(5), 'may-be-appropriate');
    assert.equal(engine.appropriatenessBand(2), 'rarely-appropriate');
  }
};
