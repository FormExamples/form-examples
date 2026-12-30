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

  // Plausible pairing (palpitations + 14-day) with borderline frequency match (weekly + 14-day).
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'palpitations';
        d.request.monitorType = '14-day';
        d.symptoms.symptomFrequency = 'weekly';
      })
    );
    assert.equal(g.appropriatenessBand, 'may-be-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-PALPITATIONS-PLAUSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-MATCH-WEEKLY-BORDERLINE'));
  }

  // "other" indication -> R-APPROP-OTHER.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'other';
      })
    );
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-OTHER'));
  }

  // Mismatch pairing (rate-control-assessment + implantable-loop-recorder) -> usually-not-appropriate.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = 'rate-control-assessment';
        d.request.monitorType = 'implantable-loop-recorder';
        d.symptoms.symptomFrequency = 'daily';
      })
    );
    assert.equal(g.appropriatenessBand, 'usually-not-appropriate');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-RATE-CONTROL-ASSESSMENT-MISMATCH'));
  }

  // Unspecified indication + symptom frequency -> R-APPROP-UNSPECIFIED, R-MATCH-UNKNOWN, missing flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.request.primaryIndication = '';
        d.symptoms.symptomFrequency = '';
      })
    );
    assert.equal(g.appropriatenessScore, null);
    assert.equal(g.appropriatenessBand, '');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-APPROP-UNSPECIFIED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-MATCH-UNKNOWN'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-INDICATION-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-SYMPTOM-FREQUENCY-001'));
  }

  // Red flags: syncope + VT + recentStrokeTia -> emergency + high priority + all three red-flag flags.
  {
    const g = engine.calculateGrade(
      clone((d) => {
        d.symptoms.syncope = true;
        d.cardiac.knownArrhythmia = 'vt';
        d.cardiac.recentStrokeTia = true;
      })
    );
    assert.equal(g.triageTier, 'emergency');
    assert.equal(g.priorityBand, 'high');
    assert.ok(g.flags.some((f) => f.flagId === 'F-SYNCOPE-RED-FLAG-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-SUSPECTED-VT-001'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-POST-STROKE-AF-DETECTION-001'));
  }

  // Unknown symptomFrequency fallback in evaluateFrequencyMatch.
  if (typeof engine.evaluateFrequencyMatch === 'function') {
    const m = engine.evaluateFrequencyMatch('unlisted', '24-hour');
    assert.equal(m.fit, '');
    assert.equal(m.firedRule, null);
  }

  // detectFlags fallback when matchFit is mismatched without recommendedMonitor.
  if (typeof engine.detectFlags === 'function') {
    const flags = engine.detectFlags(routine.state, { matchFit: 'mismatched' });
    const f = flags.find((x) => x.flagId === 'F-SYMPTOM-FREQUENCY-MONITOR-MISMATCH-001');
    assert.ok(f);
    assert.match(f.suggestedAction, /Confirm the monitor duration/);
  }
};
