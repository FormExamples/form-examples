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

  // All absolute and relative contraindications + high-severity flags (HbA1c > 10, BMI >= 40, age >= 75).
  {
    const s = clone((d) => {
      d.demographics.dob = '1945-01-01';
      d.bodyComposition.heightCm = 165;
      d.bodyComposition.weightKg = 115; // BMI ~42.2
      d.metabolicProfile.hba1c = 11.2;
      d.metabolicProfile.fastingGlucose = 13.5;
      d.currentMedications.insulinTherapy = 'yes';
      d.currentMedications.insulinType = 'Basal glargine';
      d.currentMedications.sulfonylureas = 'yes';
      d.cardiovascularRisk.previousMI = 'yes';
      d.cardiovascularRisk.peripheralVascularDisease = 'yes';
      d.contraindicationsScreening.familyHistoryMTC = 'yes';
      d.contraindicationsScreening.men2Syndrome = 'yes';
      d.contraindicationsScreening.pancreatitisHistory = 'yes';
      d.contraindicationsScreening.pregnancyPlanned = 'yes';
      d.contraindicationsScreening.type1Diabetes = 'yes';
      d.contraindicationsScreening.allergySemaglutide = 'yes';
      d.contraindicationsScreening.diabeticRetinopathySevere = 'yes';
      d.contraindicationsScreening.breastfeeding = 'yes';
      d.contraindicationsScreening.severeGIDisease = 'yes';
      d.gastrointestinalHistory.gastroparesis = 'yes';
      d.gastrointestinalHistory.ibd = 'yes';
      d.gastrointestinalHistory.previousBariatricSurgery = 'yes';
      d.mentalHealthScreening.eatingDisorderHistory = 'yes';
      d.mentalHealthScreening.eatingDisorderDetails = 'History of binge eating';
      d.mentalHealthScreening.suicidalIdeation = 'yes';
      d.mentalHealthScreening.bodyDysmorphia = 'yes';
      d.mentalHealthScreening.bingeDrinkingHistory = 'yes';
    });
    const g = engine.evaluateEligibility(s);
    assert.equal(g.eligibilityStatus, 'Ineligible');
    assert.ok(g.absoluteContraindications.length >= 6);
    assert.ok(g.relativeContraindications.length >= 6);

    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    for (const id of [
      'FLAG-HYPO-001',
      'FLAG-HYPO-002',
      'FLAG-HBA1C-001',
      'FLAG-BMI-001',
      'FLAG-CVD-001',
      'FLAG-CVD-002',
      'FLAG-ED-001',
      'FLAG-SI-001',
      'FLAG-BD-001',
      'FLAG-GI-001',
      'FLAG-GI-003',
      'FLAG-BF-001',
      'FLAG-AGE-001',
      'FLAG-RENAL-001',
      'FLAG-ALCOHOL-001',
      'FLAG-BARI-001'
    ]) {
      assert.ok(ids.has(id), `expected flag ${id}`);
    }
  }

  // Secondary branches: HbA1c 8.5 (>8, <=10), age 68 (65-74), low BMI (<27) for weight-management.
  {
    const s = clone((d) => {
      d.demographics.dob = '1958-01-01';
      d.indicationGoals.primaryIndication = 'weight-management';
      d.bodyComposition.heightCm = 175;
      d.bodyComposition.weightKg = 70; // BMI ~22.9
      d.metabolicProfile.hba1c = 8.5;
    });
    const g = engine.evaluateEligibility(s);
    assert.ok(g.relativeContraindications.some((r) => r.id === 'BMI-LOW-001'));

    const flags = engine.detectAdditionalFlags(s);
    const ids = new Set(flags.map((f) => f.id));
    assert.ok(ids.has('FLAG-HBA1C-002'));
    assert.ok(ids.has('FLAG-BMI-LOW-001'));
    assert.ok(ids.has('FLAG-AGE-002'));
  }
};
