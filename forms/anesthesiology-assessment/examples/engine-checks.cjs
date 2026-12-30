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

  // Exercise remaining ASA classes (ii, v, vi, '') and helper labels if exported.
  for (const [klass, expectedRisk] of [
    ['ii', 'low'],
    ['iv', 'high'],
    ['v', 'critical'],
    ['vi', 'critical'],
    ['', '']
  ]) {
    const g = engine.gradeAssessment(
      clone((d) => {
        d.investigationsAndPlan.asaClass = klass;
      })
    );
    assert.equal(g.asa.riskLevel, expectedRisk);
  }
  if (typeof engine.asaClassLabel === 'function') {
    assert.equal(typeof engine.asaClassLabel(''), 'string');
  }
  if (typeof engine.mallampatiLabel === 'function') {
    for (const c of ['i', 'ii', 'iii', 'iv', '']) {
      assert.equal(typeof engine.mallampatiLabel(c), 'string');
    }
  }

  // Exercise missed airway rules (MALL-003, 004, 006, 008), RCRI rules (RCRI-004, 005, 006), and high-priority flags.
  {
    const s = clone((d) => {
      d.physicalExam.mouthOpening = 2.5;
      d.physicalExam.thyromentalDistance = 5.5;
      d.physicalExam.dentitionLooseTeeth = true;
      d.physicalExam.dentitionProminentIncisors = true;
      d.previousAnaesthesia.difficultIntubation = true;
      d.previousAnaesthesia.malignantHyperthermia = 'yes';
      d.investigationsAndPlan.rcriCerebrovascularDisease = 'yes';
      d.investigationsAndPlan.rcriHighCreatinine = 'yes';
      d.medications.onAnticoagulants = 'yes';
      d.medications.onAntiplatelets = 'yes';
      d.medications.onInsulin = 'yes';
      d.medications.onSteroids = 'yes';
      d.medications.onMaois = 'yes';
      d.allergies.latexAllergy = 'yes';
      d.allergies.list = [
        { allergen: 'Suxamethonium', severity: 'anaphylaxis' },
        { allergen: 'Penicillin', severity: 'mild' },
        { allergen: 'Aspirin', severity: 'mild' }
      ];
      d.medicalHistory.gord = 'yes';
      d.socialHistory.pregnancyStatus = 'pregnant';
      d.socialHistory.smoking = 'current';
      d.socialHistory.alcoholUnitsPerWeek = 20;
      d.socialHistory.canClimbTwoFlights = 'no';
      d.vitalSigns.systolicBp = 190;
      d.vitalSigns.spo2 = 91;
      d.vitalSigns.bmi = 42;
    });
    const g = engine.gradeAssessment(s);
    for (const id of ['MALL-003', 'MALL-004', 'MALL-006', 'MALL-008']) {
      assert.ok(g.airway.firedRules.some((r) => r.id === id), `expected airway rule ${id}`);
    }
    for (const id of ['RCRI-004', 'RCRI-005', 'RCRI-006']) {
      assert.ok(g.rcri.firedRules.some((r) => r.id === id), `expected RCRI rule ${id}`);
    }
    const flags = engine.detectAdditionalFlags(s);
    for (const id of [
      'FLAG-LATEX',
      'FLAG-ANAPH-0',
      'FLAG-MULTI-ALLERGY',
      'FLAG-MH',
      'FLAG-ANTICOAG',
      'FLAG-ANTIPLATE',
      'FLAG-INSULIN',
      'FLAG-STEROIDS',
      'FLAG-MAOI',
      'FLAG-DIFF-AIRWAY',
      'FLAG-GORD',
      'FLAG-PREGNANT',
      'FLAG-HYPERTENSION',
      'FLAG-HYPOXIA',
      'FLAG-MORBID-OBESITY',
      'FLAG-SMOKER',
      'FLAG-ALCOHOL',
      'FLAG-LOW-FUNC'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Obesity band (35 <= BMI <= 40) -> FLAG-OBESITY.
  {
    const s = clone((d) => {
      d.vitalSigns.bmi = 36;
    });
    const flags = engine.detectAdditionalFlags(s);
    assert.ok(flags.some((f) => f.id === 'FLAG-OBESITY'));
  }
};
