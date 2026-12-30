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

  // Hypoglycaemia mimic (< 3.5 mmol/L) + complete negative/zero score with focal sign -> override flag.
  {
    const s = clone((d) => {
      d.precondition.bloodGlucose = 2.8;
      d.mimics.lossOfConsciousness = 'yes';
      d.mimics.seizureActivity = 'yes';
      d.signs.facialWeakness = 'yes';
    });
    const g = engine.calculateRosierGrade(s);
    assert.equal(g.rosierScore, -1);
    const flags = engine.detectFlaggedIssues(s, g.rosierScore);
    assert.ok(flags.some((f) => f.id === 'F-HYPOGLYCAEMIA-MIMIC-001'));
    assert.ok(flags.some((f) => f.id === 'F-CLINICAL-SUSPICION-OVERRIDE-001' && f.description.includes('Stroke unlikely by score')));
  }

  // Incomplete score (rosierScore null) with score so far <= 0 and focal sign present -> override flag with "Score so far".
  {
    const s = clone((d) => {
      d.mimics.lossOfConsciousness = 'yes';
      d.mimics.seizureActivity = 'yes';
      d.signs.facialWeakness = 'yes';
      d.signs.armWeakness = '';
    });
    const g = engine.calculateRosierGrade(s);
    assert.equal(g.rosierScore, null);
    const flags = engine.detectFlaggedIssues(s, g.rosierScore);
    assert.ok(flags.some((f) => f.id === 'F-CLINICAL-SUSPICION-OVERRIDE-001' && f.description.includes('Score so far')));
  }
};
