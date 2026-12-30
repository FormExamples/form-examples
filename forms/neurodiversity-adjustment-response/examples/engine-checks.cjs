'use strict';

const assert = require('node:assert/strict');

const PERSON = ['name', 'role', 'jobTitle', 'department', 'email', 'phone'];

function flatten(state) {
  const out = {};
  for (const [group, fields] of Object.entries(state)) {
    for (const [name, value] of Object.entries(fields)) {
      const own = (group === 'worker' || group === 'manager') && PERSON.includes(name);
      out[own ? group + name[0].toUpperCase() + name.slice(1) : name] = value;
    }
  }
  return out;
}

module.exports = (engine, personas, stack) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const grade = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return engine.calculateGrade(stack === 'svelte' ? flatten(s) : s);
  };

  // Partially agreed without alternative/decline reason/rationale + agreed without review + trial without weeks + undue delay (>20 days).
  {
    const g = grade((d) => {
      d.decision.overallDecision = 'partially-agreed';
      d.decision.decisionRationale = '';
      d.decision.declineReasonCategory = '';
      d.response.assessedDate = '2026-07-01';
      d.response.respondedDate = '2026-08-25';
      d.review.reviewScheduled = false;
      d.review.trialPeriod = true;
      d.review.trialPeriodWeeks = 0;
    });
    assert.equal(g.outcomeClassification, 'partially-agreed');
    assert.equal(g.legalRiskBand, 'caution');
    assert.equal(g.followUpUrgency, 'urgent-review');
    assert.equal(g.recommendation, 'schedule-review');
    for (const id of ['R-OUTCOME-PARTIAL', 'R-LEGAL-PARTIAL-UNEXPLAINED', 'R-FOLLOWUP-NO-REVIEW']) {
      assert.ok(g.firedRules.some((r) => r.ruleId === id), `expected ${id}`);
    }
    for (const id of [
      'F-UNDUE-DELAY-001',
      'F-NO-REVIEW-001',
      'F-NO-TRIAL-001',
      'F-MISSING-RATIONALE-001'
    ]) {
      assert.ok(g.flags.some((f) => f.flagId === id), `expected ${id}`);
    }
  }

  // Alternative offered -> R-OUTCOME-ALTERNATIVE.
  {
    const g = grade((d) => {
      d.decision.overallDecision = 'alternative-offered';
    });
    assert.equal(g.outcomeClassification, 'alternative-offered');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-OUTCOME-ALTERNATIVE'));
  }

  // Deferred without OH referral, nothing agreed, no review scheduled -> R-OUTCOME-DEFERRED, R-FOLLOWUP-NONE, seek-occupational-health.
  {
    const g = grade((d) => {
      d.decision.overallDecision = 'deferred';
      for (const k of Object.keys(d.adjustments)) {
        if (typeof d.adjustments[k] === 'boolean') d.adjustments[k] = false;
      }
      d.review.reviewScheduled = false;
      d.support.occupationalHealthReferred = false;
    });
    assert.equal(g.outcomeClassification, 'deferred');
    assert.equal(g.followUpUrgency, 'none');
    assert.equal(g.recommendation, 'seek-occupational-health');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-OUTCOME-DEFERRED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FOLLOWUP-NONE'));
  }

  // High legal risk without escalation -> R-FOLLOWUP-LEGAL-RISK & reconsider-decision.
  {
    const g = grade((d) => {
      d.decision.overallDecision = 'declined';
      d.decision.decisionRationale = '';
      d.decision.declineReasonCategory = '';
      d.signOff.escalated = false;
      for (const k of Object.keys(d.adjustments)) {
        if (typeof d.adjustments[k] === 'boolean') d.adjustments[k] = false;
      }
    });
    assert.equal(g.legalRiskBand, 'high-risk');
    assert.equal(g.followUpUrgency, 'urgent-review');
    assert.equal(g.recommendation, 'reconsider-decision');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-FOLLOWUP-LEGAL-RISK'));
  }
};
