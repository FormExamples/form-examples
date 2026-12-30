'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Partial review (core gates seizure + medication documented, non-gate SUDEP missing),
  // plus status epilepticus, valproate without PPP, folic acid missing, driving while not eligible,
  // suicidality, poor adherence, and significant ASM side effects.
  {
    const g = engine.review(
      clone((d) => {
        d.medication.currentAsms = 'Sodium valproate 500mg BD';
        d.medication.asmAdherence = 'poor';
        d.medication.asmSideEffects = 'significant';
        d.injuries.statusEpilepticus = 'yes';
        d.childbearing.womanOfChildbearingPotential = 'yes';
        d.childbearing.onValproate = 'yes';
        d.childbearing.pregnancyPreventionProgramme = 'not-in-place';
        d.childbearing.folicAcid = 'no';
        d.safety.currentlyDriving = 'yes';
        d.safety.dvlaEligible = 'not-eligible';
        d.mentalHealth.mentalHealthConcern = 'suicidality';
        d.sudep.sudepDiscussed = '';
      })
    );
    assert.equal(g.reviewStatus, 'partial');
    assert.equal(g.seizureControl, 'uncontrolled');
    assert.ok(g.firedRules.some((r) => r.id === 'R-SEIZURE-CONTROL-STATUS-02'));
    const flagIds = new Set((g.flaggedIssues || g.flags).map((f) => f.id));
    for (const id of [
      'F-VALPROATE-PPP-001',
      'F-STATUS-EPILEPTICUS-001',
      'F-DRIVING-SAFETY-001',
      'F-MENTAL-HEALTH-001',
      'F-POOR-ADHERENCE-001',
      'F-ASM-SIDE-EFFECTS-001',
      'F-FOLIC-ACID-MISSING-001'
    ]) {
      assert.ok(flagIds.has(id), `expected flag ${id}`);
    }
  }

  // Weekly seizures (forces uncontrolled via frequency) + depression mental-health flag.
  {
    const g = engine.review(
      clone((d) => {
        d.seizures.seizureFrequency = 'weekly';
        d.seizures.seizureTrend = 'stable';
        d.mentalHealth.mentalHealthConcern = 'depression';
      })
    );
    assert.equal(g.seizureControl, 'uncontrolled');
    assert.ok(g.firedRules.some((r) => r.id === 'R-SEIZURE-CONTROL-FREQUENCY-02'));
    assert.ok((g.flaggedIssues || g.flags).some((f) => f.id === 'F-MENTAL-HEALTH-002' && f.priority === 'medium'));
  }

  // Increasing seizure trend without status epilepticus or weekly/daily frequency.
  {
    const g = engine.review(
      clone((d) => {
        d.seizures.seizureFrequency = 'monthly';
        d.seizures.seizureTrend = 'increasing';
      })
    );
    assert.equal(g.seizureControl, 'uncontrolled');
    assert.ok(g.firedRules.some((r) => r.id === 'R-SEIZURE-CONTROL-TREND-02'));
  }
};
