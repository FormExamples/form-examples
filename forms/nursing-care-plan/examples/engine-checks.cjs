'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const grade = engine.validate || engine.gradeCarePlan;
  assert.equal(typeof grade, 'function');
  const flagsOf = (g) => g.flags || g.flaggedIssues;

  // Problem-level overdue unmet goal (nextReviewDate in past) + goal-level overdue unmet goal.
  {
    const s = structuredClone(base.state);
    assert.ok(s.problems.length >= 2, 'expected at least 2 problems');
    s.problems[0].goalMet = 'not-met';
    s.problems[0].nextReviewDate = '2020-01-01';
    s.problems[1].goalMet = 'partially-met';
    s.problems[1].nextReviewDate = '2099-01-01';
    s.problems[1].goals = [
      {
        id: 'g-overdue',
        description: 'Mobilise independently',
        targetDate: '2020-01-01',
        met: 'not-met'
      }
    ];
    const g = grade(s);
    const flags = flagsOf(g);
    assert.ok(flags.some((f) => f.id === `FLAG-OVERDUE-${s.problems[0].id}`));
    assert.ok(flags.some((f) => f.id === `FLAG-OVERDUE-${s.problems[1].id}`));
  }
};
