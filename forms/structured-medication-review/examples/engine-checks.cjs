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

  // High ACB (>=3), STOPP, START, monitoring gaps + overdue count, poor adherence, high-risk without indication.
  {
    const s = clone((d) => {
      d.monitoring.overdueMonitoringCount = 2;
      d.medicines = [
        {
          drugName: 'Amitriptyline',
          formStrength: '25mg tablets',
          doseRegimen: 'One at night',
          indication: '',
          indicationRecorded: 'no',
          isRegular: 'yes',
          isHighRisk: 'yes',
          highRiskClass: 'anticholinergic',
          adherence: 'poor',
          anticholinergicBurdenPoints: 3,
          monitoringRequired: 'yes',
          monitoringUpToDate: 'no',
          deprescribingCandidate: 'yes',
          stoppCriterion: 'D1: Tricyclic antidepressant with dementia',
          startCriterion: 'A1: Vitamin K antagonist or DOAC'
        }
      ];
    });
    const g = engine.calculateSmrGrade(s);
    assert.ok(g.anticholinergicBurdenScore >= 3);
    assert.ok(g.stopFlags.length > 0);
    assert.ok(g.startFlags.length > 0);

    const flags = engine.detectFlaggedIssues(s, g);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'F-HIGH-ACB-001',
      'F-STOPP-TRIGGER-001',
      'F-START-OMISSION-001',
      'F-MISSING-MONITORING-001',
      'F-ADHERENCE-CONCERN-001',
      'F-HIGH-RISK-NO-INDICATION-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }

    if (typeof engine.gradeReview === 'function') {
      const full = engine.gradeReview(s);
      assert.ok(Array.isArray(full.flaggedIssues));
      assert.ok(full.flaggedIssues.some((f) => f.id === 'F-HIGH-ACB-001'));
    }
  }

  // Incomplete review + unanswered burden items -> F-INCOMPLETE-001 & F-BURDEN-INCOMPLETE-001.
  {
    const s = clone((d) => {
      d.problems = { ...d.problems, primaryConditions: '', problemListReviewed: 'no' };
      d.plan = { ...d.plan, reviewCompleted: 'no', summary: '' };
      d.medicines = [
        {
          ...d.medicines[0],
          isRegular: '',
          isHighRisk: '',
          anticholinergicBurdenPoints: null,
          monitoringRequired: ''
        }
      ];
    });
    const g = engine.calculateSmrGrade(s);
    assert.equal(g.reviewStatus, 'incomplete');
    const flags = engine.detectFlaggedIssues(s, g);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('F-INCOMPLETE-001'));
    assert.ok(ids.has('F-BURDEN-INCOMPLETE-001'));
  }
};
