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

  // Comprehensive high-risk profile exercising age >= 40, amenorrhoea, recurrent miscarriage,
  // prior ectopic, low ovarian reserve (AMH/FSH/AFC), endocrine abnormalities, severe semen
  // abnormalities (concentration < 5, motility, morphology, volume), pelvic & cancer history,
  // abnormal tubal/pelvic/uterine investigations, BMI >= 35, lifestyle & supplement flags.
  {
    const s = clone((d) => {
      d.demographics.patientDateOfBirth = '1984-01-01';
      d.menstrualCycle.cycleRegularity = 'absent';
      d.reproductiveHistory.priorPregnancies = 4;
      d.reproductiveHistory.priorMiscarriages = 3;
      d.reproductiveHistory.priorEctopic = 1;
      d.hormoneProfile.amh = 4.0;
      d.hormoneProfile.fsh = 11.2;
      d.hormoneProfile.prolactin = 650;
      d.hormoneProfile.tsh = 3.5;
      d.hormoneProfile.progesteroneDay21 = 15;
      d.investigations.antralFollicleCount = 3;
      d.investigations.hysterosalpingogramDone = 'yes';
      d.investigations.hysterosalpingogramResult = 'abnormal';
      d.investigations.laparoscopyDone = 'yes';
      d.investigations.laparoscopyResult = 'abnormal';
      d.investigations.hysteroscopyDone = 'yes';
      d.investigations.hysteroscopyResult = 'abnormal';
      d.partnerSemen.semenAnalysisDone = 'yes';
      d.partnerSemen.semenVolumeMl = 1.0;
      d.partnerSemen.semenConcentrationMillionPerMl = 3;
      d.partnerSemen.semenTotalMotilityPercent = 30;
      d.partnerSemen.semenProgressiveMotilityPercent = 20;
      d.partnerSemen.semenNormalMorphologyPercent = 2;
      d.partnerSemen.partnerSmoking = 'current';
      d.medicalSurgicalHistory.pelvicInflammatoryDisease = 'yes';
      d.medicalSurgicalHistory.endometriosis = 'yes';
      d.medicalSurgicalHistory.polycysticOvarySyndrome = 'yes';
      d.medicalSurgicalHistory.cancerHistory = 'yes';
      d.lifestyleFactors.bmi = 36;
      d.lifestyleFactors.tobaccoStatus = 'current';
      d.lifestyleFactors.alcoholLevel = 'heavy';
      d.lifestyleFactors.recreationalDrugs = 'yes';
      d.medicationsSupplements.folicAcid = 'no';
    });
    const g = engine.calculateConcern(s);
    assert.equal(g.concernLevel, 'high');
    const ruleIds = new Set(g.firedRules.map((r) => r.id));
    for (const id of [
      'FERT-OR-003',
      'FERT-OR-004',
      'FERT-HOR-001',
      'FERT-HOR-002',
      'FERT-HOR-003',
      'FERT-RH-001',
      'FERT-RH-002',
      'FERT-TUB-001',
      'FERT-TUB-002',
      'FERT-TUB-003',
      'FERT-SEM-001',
      'FERT-SEM-002',
      'FERT-SEM-003',
      'FERT-SEM-004',
      'FERT-SEM-005',
      'FERT-SEM-006'
    ]) {
      assert.ok(ruleIds.has(id), `expected rule ${id}`);
    }
    const flags = engine.detectAdditionalFlags(s);
    const flagIds = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-AGE-001',
      'FLAG-CYC-001',
      'FLAG-RH-001',
      'FLAG-OR-001',
      'FLAG-OR-002',
      'FLAG-OR-003',
      'FLAG-HOR-001',
      'FLAG-HOR-002',
      'FLAG-HOR-003',
      'FLAG-SEM-001',
      'FLAG-SEM-003',
      'FLAG-SEM-004',
      'FLAG-SEM-005',
      'FLAG-SEM-006',
      'FLAG-PEL-001',
      'FLAG-PEL-002',
      'FLAG-PEL-003',
      'FLAG-RH-002',
      'FLAG-TUB-001',
      'FLAG-BMI-001',
      'FLAG-LIFE-001',
      'FLAG-LIFE-002',
      'FLAG-LIFE-003',
      'FLAG-LIFE-004',
      'FLAG-SUPP-001',
      'FLAG-CAN-001'
    ]) {
      assert.ok(flagIds.has(id), `expected flag ${id}`);
    }
  }

  // Age 36-39 (FLAG-AGE-002), oligozoospermia 5-15 (FLAG-SEM-002), BMI 30-34 (FLAG-BMI-002).
  {
    const s = clone((d) => {
      d.demographics.patientDateOfBirth = '1988-01-01';
      d.partnerSemen.semenAnalysisDone = 'yes';
      d.partnerSemen.semenConcentrationMillionPerMl = 10;
      d.lifestyleFactors.bmi = 32;
    });
    const flags = engine.detectAdditionalFlags(s);
    const flagIds = new Set(flags.map((f) => f.id));
    assert.ok(flagIds.has('FLAG-AGE-002'));
    assert.ok(flagIds.has('FLAG-SEM-002'));
    assert.ok(flagIds.has('FLAG-BMI-002'));
  }

  // Underweight BMI < 19 (FERT-BMI-001, FLAG-BMI-003) + investigation-due missing ovarian reserve
  // and HSG/laparoscopy/hysteroscopy done without results.
  {
    const s = clone((d) => {
      d.reproductiveHistory.durationTryingMonths = 14;
      d.lifestyleFactors.bmi = 17.5;
      d.hormoneProfile.amh = null;
      d.hormoneProfile.fsh = null;
      d.investigations.antralFollicleCount = null;
      d.investigations.hysterosalpingogramDone = 'yes';
      d.investigations.hysterosalpingogramResult = '';
      d.investigations.laparoscopyDone = 'yes';
      d.investigations.laparoscopyResult = '';
      d.investigations.hysteroscopyDone = 'yes';
      d.investigations.hysteroscopyResult = '';
    });
    const g = engine.calculateConcern(s);
    assert.ok(g.firedRules.some((r) => r.id === 'FERT-BMI-001'));
    const flags = engine.detectAdditionalFlags(s);
    const flagIds = new Set(flags.map((f) => f.id));
    assert.ok(flagIds.has('FLAG-BMI-003'));
    assert.ok(flagIds.has('FLAG-INCOMPLETE-001'));
  }
};
