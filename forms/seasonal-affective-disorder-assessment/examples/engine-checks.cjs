'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const base = personas[0];
  assert.ok(base, 'expected base persona');

  const grade = engine.gradeSAD || engine.calculateSadGrade;
  assert.equal(typeof grade, 'function', 'expected SAD grader');

  const clone = (mut) => {
    const s = structuredClone(base.state);
    mut(s);
    return s;
  };

  // Label & display helpers in sad-rules.
  assert.equal(engine.spaqBandLabel('no-sad'), 'No SAD');
  assert.equal(engine.spaqBandLabel('subsyndromal'), 'Subsyndromal SAD');
  assert.equal(engine.spaqBandLabel('sad-likely'), 'SAD likely');
  assert.equal(engine.spaqBandLabel(''), 'Incomplete');

  assert.equal(engine.phq9BandLabel('minimal'), 'Minimal depression');
  assert.equal(engine.phq9BandLabel('mild'), 'Mild depression');
  assert.equal(engine.phq9BandLabel('moderate'), 'Moderate depression');
  assert.equal(engine.phq9BandLabel('moderately-severe'), 'Moderately severe depression');
  assert.equal(engine.phq9BandLabel('severe'), 'Severe depression');
  assert.equal(engine.phq9BandLabel(''), 'Incomplete');

  assert.equal(engine.combinedSeverityLabel('no-sad'), 'No SAD');
  assert.equal(engine.combinedSeverityLabel('mild'), 'Mild');
  assert.equal(engine.combinedSeverityLabel('moderate'), 'Moderate');
  assert.equal(engine.combinedSeverityLabel('severe'), 'Severe');
  assert.equal(engine.combinedSeverityLabel('critical'), 'Critical — urgent review');
  assert.equal(engine.combinedSeverityLabel(''), 'Incomplete');

  assert.equal(engine.scoreDisplay(12, 12, 24), '12 / 24');
  assert.equal(engine.scoreDisplay(null, 5, 24), 'At least 5 / 24');
  assert.equal(engine.scoreDisplay(null, 0, 24), 'Incomplete');

  assert.equal(engine.provisionalLabel('Mild', true), 'At least: Mild');
  assert.equal(engine.provisionalLabel('Mild', false), 'Mild');

  assert.equal(engine.phq9SubstitutionNote(0), '');
  assert.ok(engine.phq9SubstitutionNote(1).includes('1 blank PHQ-9 item '));
  assert.ok(engine.phq9SubstitutionNote(2).includes('2 blank PHQ-9 items'));

  if (typeof engine.combinedSeverityClass === 'function') {
    assert.equal(engine.combinedSeverityClass(''), '');
    assert.equal(engine.combinedSeverityClass('severe'), 'severity-severe');
  }

  // Combined severity 'severe': SPAQ sad-likely (>=11) + PHQ-9 moderately-severe (15-19), no suicidal risk.
  {
    const s = clone((d) => {
      d.sleepEnergy.spaq = { sleepLength: 3, energyLevel: 3 };
      d.appetiteWeight.spaq = { appetite: 2, weight: 2 };
      d.socialOccupational.spaq = { mood: 2, socialActivity: 2 };
      d.currentMood.phq9 = { q1: 2, q2: 2, q3: 2, q4: 2, q5: 2, q6: 2, q7: 2, q8: 2, q9: 0 };
      d.riskAssessment.suicidalIdeation = 'no';
      d.riskAssessment.suicidalIntent = 'no';
      d.riskAssessment.selfHarm = 'no';
      d.riskAssessment.previousAttempt = 'no';
      d.socialOccupational.workImpaired = 'yes';
      d.socialOccupational.relationshipsImpaired = 'yes';
    });
    const g = grade(s);
    assert.equal(g.spaqBand, 'sad-likely');
    assert.equal(g.phq9Band, 'moderately-severe');
    assert.equal(g.combinedSeverity, 'severe');
    const flags = engine.detectAdditionalFlags(s, g);
    assert.ok(flags.some((f) => f.id === 'FLAG-SEASONAL-IMPACT'));
    assert.ok(flags.some((f) => f.id === 'FLAG-CARE-003'));
    assert.ok(flags.some((f) => f.id === 'FLAG-CARE-004'));
  }

  // All remaining risk, care, sleep, and lifestyle flags.
  {
    const s = clone((d) => {
      d.demographics.latitude = '55 N';
      d.riskAssessment.suicidalIdeation = 'yes';
      d.riskAssessment.suicidalIntent = 'yes';
      d.riskAssessment.suicidalPlan = 'Described plan';
      d.riskAssessment.selfHarm = 'yes';
      d.riskAssessment.previousAttempt = 'yes';
      d.riskAssessment.safetyPlanInPlace = 'no';
      d.lightExposure.lightTherapyAccess = 'no';
      d.lightExposure.dailyOutdoorMinutes = 15;
      d.lightExposure.workIndoors = 'yes';
      d.lightExposure.curtainsClosedDaytime = 'yes';
      d.sleepEnergy.hypersomnia = 'yes';
      d.sleepEnergy.morningFatigue = 'yes';
      d.appetiteWeight.carbohydrateCraving = 'yes';
    });
    const g = grade(s);
    assert.equal(g.combinedSeverity, 'critical');
    const flags = engine.detectAdditionalFlags(s, g);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-RISK-002',
      'FLAG-RISK-003',
      'FLAG-RISK-004',
      'FLAG-RISK-005',
      'FLAG-CARE-002',
      'FLAG-SLEEP-001',
      'FLAG-SLEEP-002',
      'FLAG-CARE-005',
      'FLAG-LIFE-001',
      'FLAG-LIFE-002',
      'FLAG-LIFE-003',
      'FLAG-LIFE-004',
      'FLAG-LIFE-005'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }
};
