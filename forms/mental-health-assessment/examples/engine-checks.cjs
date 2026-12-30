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

  // HTML formatting helpers & severity label defaults.
  if (typeof engine.phq9SeverityLabel === 'function') {
    assert.ok(!engine.phq9SeverityLabel('unknown'));
  }
  if (typeof engine.gad7SeverityLabel === 'function') {
    assert.equal(engine.gad7SeverityLabel('unknown'), '');
  }
  if (typeof engine.severityClass === 'function') {
    assert.equal(engine.severityClass('minimal'), 'severity-minimal');
    assert.equal(engine.severityClass('mild'), 'severity-mild');
    assert.equal(engine.severityClass('moderate'), 'severity-moderate');
    assert.equal(engine.severityClass('moderately-severe'), 'severity-moderately-severe');
    assert.equal(engine.severityClass('severe'), 'severity-severe');
    assert.equal(engine.severityClass('other'), '');
  }
  if (typeof engine.scoreText === 'function') {
    assert.equal(engine.scoreText({ score: 5, maxScore: 27, provisional: false, answeredTotal: 5 }), '5 / 27');
    assert.equal(
      engine.scoreText({ score: null, maxScore: 27, provisional: true, answeredTotal: 15 }),
      'At least 15 / 27'
    );
    assert.equal(
      engine.scoreText({ score: null, maxScore: 27, provisional: false, answeredTotal: 2 }),
      'No total'
    );
  }
  if (typeof engine.auditCText === 'function') {
    assert.equal(engine.auditCText({ auditC: null, auditCAnsweredTotal: 1 }).score, 'No total');
    assert.equal(engine.auditCText({ auditC: null, auditCAnsweredTotal: 5 }).positive, true);
    assert.equal(engine.auditCText({ auditC: 2, auditCAnsweredTotal: 2 }).positive, false);
    assert.equal(engine.auditCText({ auditC: 6, auditCAnsweredTotal: 6 }).positive, true);
  }

  // Moderately severe PHQ-9 (16) + active-with-plan, current self-harm, harm-to-others intent,
  // regular drug use, homeless, no support system, severe functional impairment.
  {
    const s = clone((d) => {
      d.phqResponses = {
        interest: 2,
        depression: 2,
        sleep: 2,
        energy: 2,
        appetite: 2,
        selfEsteem: 2,
        concentration: 2,
        psychomotor: 2,
        suicidalThoughts: 0
      };
      d.riskAssessment.suicidalIdeation = 'active-with-plan';
      d.riskAssessment.selfHarm = 'current';
      d.riskAssessment.harmToOthers = 'intent';
      d.riskAssessment.hasSafetyPlan = 'no';
      d.substanceUse.drugUse = 'regular';
      d.socialFunctional.housingStatus = 'homeless';
      d.socialFunctional.supportSystem = 'none';
      d.socialFunctional.functionalImpairment = 'severe';
    });
    const g = engine.gradeAssessment(s);
    assert.equal(g.phq9.severity, 'moderately-severe');
    const flags = g.additionalFlags;
    for (const id of [
      'FLAG-SI-001',
      'FLAG-SH-001',
      'FLAG-HO-001',
      'FLAG-DEP-002',
      'FLAG-SUB-002',
      'FLAG-SAFETY-001',
      'FLAG-SOCIAL-001',
      'FLAG-SOCIAL-003',
      'FLAG-FUNC-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Alternate branches: active-no-plan, past self-harm, harm-to-others thoughts, occasional drug use, unstable housing.
  {
    const s = clone((d) => {
      d.riskAssessment.suicidalIdeation = 'active-no-plan';
      d.riskAssessment.selfHarm = 'past';
      d.riskAssessment.harmToOthers = 'thoughts';
      d.substanceUse.drugUse = 'occasional';
      d.socialFunctional.housingStatus = 'unstable';
    });
    const flags = engine.detectAdditionalFlags(s);
    for (const id of ['FLAG-SI-002', 'FLAG-SH-002', 'FLAG-HO-002', 'FLAG-SUB-003', 'FLAG-SOCIAL-002']) {
      assert.ok(flags.some((f) => f.id === id), `expected ${id}`);
    }
  }

  // Passive suicidal ideation.
  {
    const s = clone((d) => {
      d.riskAssessment.suicidalIdeation = 'passive';
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-SI-003'));
  }
};
