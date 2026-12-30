'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const personas = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'personas.json'), 'utf8')
).personas;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

function gradeAndFlags(engine, data) {
  const g = engine.calculateAntenatalRisk(data);
  const flags =
    typeof engine.detectAdditionalFlags === 'function'
      ? engine.detectAdditionalFlags(data)
      : g.additionalFlags;
  return { g, flags };
}

module.exports = function check(engine) {
  const low = personas[0].state;

  // High-risk comprehensive case covering critical/high safeguarding, mental health, fetal, obstetric, medical, screening, BMI>=35, age>=40, lifestyle, multiple/IVF flags, and >=24w fetal-assessment completeness.
  {
    const d = clone(low);
    d.maternalDemographics.ageAtBooking = 41;
    d.maternalDemographics.bmi = 36;
    d.currentPregnancy.gestationWeeks = 29;
    d.currentPregnancy.multiplePregnancy = 'yes';
    d.currentPregnancy.chorionicity = 'DCDA';
    d.currentPregnancy.ivfConception = 'yes';
    d.obstetricHistory.gravidity = 2;
    d.obstetricHistory.previousPreEclampsia = 'yes';
    d.obstetricHistory.previousPretermBirth = 'yes';
    d.obstetricHistory.previousStillbirths = 1;
    d.obstetricHistory.previousCaesarean = 'yes';
    d.obstetricHistory.previousCaesareanCount = 1;
    d.obstetricHistory.previousGestationalDiabetes = 'yes';
    d.obstetricHistory.previousPostpartumHaemorrhage = 'yes';
    d.medicalHistory.previousVte = 'yes';
    d.medicalHistory.cardiacDisease = 'yes';
    d.medicalHistory.preExistingDiabetes = 'yes';
    d.medicalHistory.chronicHypertension = 'yes';
    d.medicalHistory.renalDisease = 'yes';
    d.medicalHistory.hivPositive = 'yes';
    d.screeningResults.combinedTestResult = 'higher-chance';
    d.screeningResults.gttResult = 'gdm-confirmed';
    d.screeningResults.anomalyScanFindings = 'abnormal';
    d.screeningResults.antibodyScreenPositive = 'yes';
    d.screeningResults.infectionScreenAbnormal = 'yes';
    d.lifestyleSocialFactors.domesticAbuse = 'yes';
    d.lifestyleSocialFactors.safeguardingConcerns = 'yes';
    d.lifestyleSocialFactors.smokingStatus = 'current';
    d.lifestyleSocialFactors.substanceUse = 'regular';
    d.lifestyleSocialFactors.alcoholUse = 'regular';
    d.lifestyleSocialFactors.femaleGenitalMutilation = 'yes';
    d.mentalHealthAssessment.selfHarmIdeation = 'yes';
    d.mentalHealthAssessment.previousSevereMentalIllness = 'yes';
    d.mentalHealthAssessment.whooley1 = 'yes';
    d.mentalHealthAssessment.whooley2 = 'yes';
    d.mentalHealthAssessment.previousPostnatalDepression = 'yes';
    d.mentalHealthAssessment.gad2Q1 = 'more-than-half';
    d.mentalHealthAssessment.gad2Q2 = 'several-days';
    d.fetalAssessment.reducedFetalMovements = 'yes';
    d.fetalAssessment.growthConcern = 'yes';

    const { g, flags } = gradeAndFlags(engine, d);
    assert.equal(g.riskLevel, 'high');
    assert.ok(g.firedRules.some((r) => r.id === 'NG201-MH-005'));
    const ids = flags.map((f) => f.id);
    for (const expected of [
      'FLAG-MH-001', 'FLAG-SAFEGUARD-001', 'FLAG-SAFEGUARD-002',
      'FLAG-FETAL-001', 'FLAG-FETAL-002', 'FLAG-OBS-001', 'FLAG-OBS-002',
      'FLAG-OBS-003', 'FLAG-OBS-004', 'FLAG-OBS-005', 'FLAG-OBS-006',
      'FLAG-VTE-001', 'FLAG-MED-001', 'FLAG-MED-002', 'FLAG-MED-003',
      'FLAG-MED-004', 'FLAG-MED-005', 'FLAG-SCREEN-001', 'FLAG-SCREEN-002',
      'FLAG-SCREEN-003', 'FLAG-SCREEN-004', 'FLAG-SCREEN-005',
      'FLAG-BMI-001', 'FLAG-AGE-001', 'FLAG-SMOKE-001', 'FLAG-SUBSTANCE-001',
      'FLAG-ALCOHOL-001', 'FLAG-FGM-001', 'FLAG-MH-002', 'FLAG-MH-003',
      'FLAG-MH-004', 'FLAG-PREG-001', 'FLAG-PREG-002'
    ]) {
      assert.ok(ids.includes(expected), `missing ${expected}`);
    }
  }

  // Moderate BMI (30-34.9) + teenage age (< 18).
  {
    const d = clone(low);
    d.maternalDemographics.bmi = 32;
    d.maternalDemographics.ageAtBooking = 17;
    const { flags } = gradeAndFlags(engine, d);
    const ids = flags.map((f) => f.id);
    assert.ok(ids.includes('FLAG-BMI-002'));
    assert.ok(ids.includes('FLAG-AGE-002'));
  }

  // Underweight BMI (< 18.5).
  {
    const d = clone(low);
    d.maternalDemographics.bmi = 17.5;
    const { flags } = gradeAndFlags(engine, d);
    assert.ok(flags.some((f) => f.id === 'FLAG-BMI-003'));
  }

  // HTML engine label/class helpers when exported.
  if (typeof engine.riskLevelLabel === 'function') {
    assert.ok(engine.riskLevelLabel('high').includes('High'));
    assert.ok(engine.riskLevelLabel('moderate', true).includes('At least'));
    assert.ok(engine.riskLevelLabel('moderate', false).includes('Moderate'));
    assert.ok(engine.riskLevelLabel('low').includes('Low'));
    assert.equal(engine.riskLevelLabel(''), 'Incomplete');
  }
  if (typeof engine.riskLevelClass === 'function') {
    assert.equal(engine.riskLevelClass('high'), 'risk-high');
    assert.equal(engine.riskLevelClass('moderate'), 'risk-moderate');
    assert.equal(engine.riskLevelClass('low'), 'risk-low');
    assert.equal(engine.riskLevelClass(''), '');
  }
};
