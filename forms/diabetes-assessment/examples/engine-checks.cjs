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

  // Fewer than 2 scored Likert items and no HbA1c -> draft control level.
  {
    const s = clone((d) => {
      d.glycaemicControl.hba1cValue = null;
      d.glycaemicControl.timeInRange = null;
      d.medications.medicationAdherence = null;
      d.selfCareLifestyle.dietAdherence = null;
      d.psychologicalWellbeing.diabetesDistress = null;
      d.psychologicalWellbeing.depressionScreening = null;
      d.psychologicalWellbeing.anxietyScreening = null;
      d.psychologicalWellbeing.fearOfHypoglycaemia = null;
      d.psychologicalWellbeing.copingAbility = null;
    });
    const g = engine.calculateControl(s);
    assert.equal(g.controlLevel, 'draft');
    assert.equal(g.controlScore, 0);
    assert.equal(g.firedRules.length, 0);
  }

  // Overdue eye screening, macroalbuminuria, and insulin without hypoglycaemia assessment flags.
  {
    const s = clone((d) => {
      d.complicationsScreening.lastEyeScreening = '';
      d.complicationsScreening.urineAcr = 45;
      d.medications.insulin = 'yes';
      d.glycaemicControl.hypoglycaemiaFrequency = '';
    });
    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-EYE-002'));
    assert.ok(ids.has('FLAG-RENAL-002'));
    assert.ok(ids.has('FLAG-MED-001'));
  }
};
