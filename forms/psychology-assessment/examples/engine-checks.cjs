'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  // Exercise HTML severityLabel helper when exported.
  if (typeof engine.severityLabel === 'function') {
    assert.equal(engine.severityLabel('normal'), 'Normal');
    assert.equal(engine.severityLabel('mild'), 'Mild');
    assert.equal(engine.severityLabel('moderate'), 'Moderate');
    assert.equal(engine.severityLabel('severe'), 'Severe');
    assert.equal(engine.severityLabel('extremely-severe'), 'Extremely Severe');
    assert.equal(engine.severityLabel(''), 'Incomplete');
  }

  // Exercise all risk-screen flags, severe (non-extremely-severe) subscales, single severe impact,
  // social isolation, and substance-use concern.
  const s = structuredClone(base.state);
  // Depression raw 12 -> scaled 24 (severe: 21-27)
  s.dassDepression = {
    item3CouldNotExperiencePositive: 2,
    item5DifficultInitiating: 2,
    item10NothingToLookForwardTo: 2,
    item13DownheartedBlue: 2,
    item16UnableToBecomeEnthusiastic: 2,
    item17NotWorthMuch: 1,
    item21LifeMeaningless: 1
  };
  // Anxiety raw 8 -> scaled 16 (severe: 15-19)
  s.dassAnxiety = {
    item2DrynessOfMouth: 2,
    item4BreathingDifficulty: 1,
    item7Trembling: 1,
    item9PanicWorry: 1,
    item15ClosedToPanic: 1,
    item19HeartActionAware: 1,
    item20ScaredWithoutReason: 1
  };
  // Stress raw 14 -> scaled 28 (severe: 26-33)
  s.dassStress = {
    item1HardToWindDown: 2,
    item6OverReact: 2,
    item8NervousEnergy: 2,
    item11AgitatedEasily: 2,
    item12DifficultToRelax: 2,
    item14Intolerant: 2,
    item18TouchyEasily: 2
  };
  s.functionalImpact.workImpact = 'severe';
  s.functionalImpact.relationshipImpact = 'mild';
  s.functionalImpact.dailyActivitiesImpact = 'mild';
  s.functionalImpact.sleepImpact = 'mild';
  s.riskScreen.harmToOthers = 'yes';
  s.riskScreen.selfHarm = 'yes';
  s.riskScreen.psychiatricEmergencyHistory = 'yes';
  s.riskScreen.hasSafetyPlan = 'no';
  s.supportAndHistory.socialSupport = 'isolated';
  s.supportAndHistory.substanceUseConcern = 'yes';

  const g = engine.calculateDass21(s);
  assert.equal(g.depression.severity, 'severe');
  assert.equal(g.anxiety.severity, 'severe');
  assert.equal(g.stress.severity, 'severe');

  const flags = engine.detectAdditionalFlags(s, g.depression, g.anxiety, g.stress);
  for (const id of [
    'FLAG-RISK-002',
    'FLAG-RISK-003',
    'FLAG-RISK-004',
    'FLAG-RISK-005',
    'FLAG-DASS-D-002',
    'FLAG-DASS-A-002',
    'FLAG-DASS-S-002',
    'FLAG-FUNC-002',
    'FLAG-SUPP-001',
    'FLAG-SUPP-002'
  ]) {
    assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
  }
};
