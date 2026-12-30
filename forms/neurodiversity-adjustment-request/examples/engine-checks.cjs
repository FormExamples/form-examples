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

  // Condition via conditionOtherDetail + high impact (not severe, not substantialLongTermImpact,
  // not diagnosed) -> R-ELIG-POSSIBLE, R-PRIORITY-HIGH, signpost-access-to-work, F-ACCESS-TO-WORK-001.
  {
    const g = grade((d) => {
      d.profile.conditionAdhd = false;
      d.profile.conditionOtherDetail = 'Auditory processing differences';
      d.profile.diagnosisStatus = 'self-identified';
      d.profile.substantialLongTermImpact = false;
      d.profile.considersDisability = 'yes';
      d.impact.currentImpact = 'high';
      d.impact.atRiskOfAbsence = false;
      d.adjustments.adjustmentEquipmentTechnology = true;
      d.evidence.accessToWorkInvolved = false;
    });
    assert.equal(g.eligibilityBand, 'possibly-covered');
    assert.equal(g.priorityTier, 'soon');
    assert.equal(g.recommendation, 'signpost-access-to-work');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-ELIG-POSSIBLE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-PRIORITY-HIGH'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-ACCESS-TO-WORK-001'));
  }

  // No condition + no difficulties -> R-ELIG-UNCLEAR & F-MISSING-DIFFICULTIES-001.
  {
    const g = grade((d) => {
      d.profile.conditionAdhd = false;
      d.profile.conditionAutism = false;
      d.profile.conditionDyslexia = false;
      d.profile.conditionDyspraxia = false;
      d.profile.conditionDyscalculia = false;
      d.profile.conditionTourettes = false;
      d.profile.conditionOther = false;
      d.profile.conditionOtherDetail = '';
      d.profile.substantialLongTermImpact = false;
      d.profile.diagnosisStatus = 'unsure';
      for (const k of Object.keys(d.difficulties)) {
        if (typeof d.difficulties[k] === 'boolean') d.difficulties[k] = false;
      }
    });
    assert.equal(g.eligibilityBand, 'unclear');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-ELIG-UNCLEAR'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-MISSING-DIFFICULTIES-001'));
  }

  // targetTimeframeFor default branch on Svelte.
  if (typeof engine.targetTimeframeFor === 'function') {
    assert.equal(engine.targetTimeframeFor('unknown'), '');
  }
};
