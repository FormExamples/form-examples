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

  // Oedema adjustment without height, then with height + amputation + moderate weight loss (5-10%)
  // + moderate BMI (19.2) -> MUST 1 (medium -> moderate composite -> observe-and-rescreen),
  // plus intentional weight loss and MUAC fallback bands (<20, 20-23.4, >=23.5).
  {
    const noHeight = engine.calculateNutritionRisk(
      clone((d) => {
        d.anthropometry.heightAsCm = null;
        d.anthropometry.oedemaPresent = 'yes';
        d.anthropometry.oedemaAdjustmentKg = 2;
        d.anthropometry.midUpperArmCircumferenceAsCm = 19;
      })
    );
    assert.equal(noHeight.bmi, null);
    assert.equal(noHeight.mustBmiScore, 2);
    assert.ok(noHeight.firedRules.some((r) => r.ruleId === 'R-MUST-MUAC-2'));
    assert.ok(noHeight.firedRules.some((r) => r.ruleId === 'R-MUST-BMI-ADJ'));

    const muac1 = engine.calculateNutritionRisk(
      clone((d) => {
        d.anthropometry.heightAsCm = null;
        d.anthropometry.weightAsKg = null;
        d.anthropometry.midUpperArmCircumferenceAsCm = 22;
        d.anthropometry.clothesOrJewelleryLooser = 'no';
      })
    );
    assert.equal(muac1.mustBmiScore, 1);
    assert.equal(muac1.mustWeightLossScore, 0);
    assert.ok(muac1.firedRules.some((r) => r.ruleId === 'R-MUST-MUAC-1'));

    const muac0 = engine.calculateNutritionRisk(
      clone((d) => {
        d.anthropometry.heightAsCm = null;
        d.anthropometry.weightAsKg = null;
        d.anthropometry.midUpperArmCircumferenceAsCm = 26;
        d.anthropometry.clothesOrJewelleryLooser = 'no';
      })
    );
    assert.equal(muac0.mustBmiScore, 0);
    assert.ok(muac0.firedRules.some((r) => r.ruleId === 'R-MUST-MUAC-0'));
  }

  // Intentional weight loss + amputation + moderate composite risk -> observe-and-rescreen.
  {
    const g = engine.calculateNutritionRisk(
      clone((d) => {
        d.anthropometry.heightAsCm = 170;
        d.anthropometry.weightAsKg = 56; // BMI 19.4 -> MUST BMI 1
        d.anthropometry.usualWeightAsKg = 62; // 9.7% loss
        d.anthropometry.weightLossIsIntentional = 'yes';
        d.anthropometry.amputationPresent = 'yes';
      })
    );
    assert.equal(g.mustWeightLossScore, 0);
    assert.equal(g.computedCompositeRisk, 'moderate');
    assert.equal(g.recommendation, 'observe-and-rescreen');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-MUST-WL-PLANNED'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-MUST-BMI-AMP'));
  }

  // Moderate unintentional weight loss (5-10%), severe muscle wasting, malabsorption (coeliac),
  // and refeeding high risk via major criteria (BMI < 16, WL > 15% tested below, days > 10, low lytes).
  {
    const g = engine.calculateNutritionRisk(
      clone((d) => {
        d.anthropometry.heightAsCm = 170;
        d.anthropometry.weightAsKg = 55; // BMI 19.0
        d.anthropometry.usualWeightAsKg = 60; // 8.3% unintentional loss
        d.anthropometry.weightLossIsIntentional = 'no';
        d.physicalExam.muscleWastingSeverity = 'severe';
        d.physicalExam.muscleWastingTemples = 'yes';
        d.history.conditionCoeliac = 'yes';
        d.dietaryRecall.proportionOfUsualIntakePercent = 70;
      })
    );
    assert.equal(g.mustWeightLossScore, 1);
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-MUST-WL-1'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-GLIM-P-WL' && r.band === 'moderate'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-GLIM-P-MM' && r.band === 'severe'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-GLIM-E-INTAKE'));
    assert.equal(g.glimDiagnosis, 'severe');
  }

  // Refeeding high risk via major criteria: BMI < 16, WL > 15%, days > 10, low electrolytes.
  {
    const g = engine.calculateNutritionRisk(
      clone((d) => {
        d.anthropometry.heightAsCm = 170;
        d.anthropometry.weightAsKg = 44; // BMI 15.2 (< 16, >= 14)
        d.anthropometry.usualWeightAsKg = 55; // 20% loss (> 15%)
        d.anthropometry.weightLossIsIntentional = 'no';
        d.screening.daysOfNegligibleIntake = 12; // > 10, <= 15
        d.biochemistry.potassiumMmolPerL = 3.1;
        d.biochemistry.magnesiumMmolPerL = 0.55;
        d.biochemistry.phosphateMmolPerL = 0.65;
      })
    );
    assert.equal(g.refeedingRisk, 'high');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-H-BMI'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-H-WL'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-H-INTAKE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-H-LYTES'));
    assert.ok(g.flags.some((f) => f.flagId === 'F-REFEEDING-SYNDROME-RISK-001'));
  }

  // Refeeding high risk via >= 2 minor criteria (BMI < 18.5, WL > 10%, days > 5, alcohol > 14),
  // plus dietitian override and all remaining safety flags.
  {
    const g = engine.calculateNutritionRisk(
      clone((d) => {
        d.patient.birthDate = '2016-01-01'; // age 10 -> paediatric flag
        d.anthropometry.heightAsCm = 170;
        d.anthropometry.weightAsKg = 51; // BMI 17.6 (< 18.5, >= 16)
        d.anthropometry.usualWeightAsKg = 58; // 12.1% (> 10%, <= 15%)
        d.anthropometry.weightLossIsIntentional = 'no';
        d.screening.daysOfNegligibleIntake = 7; // > 5, <= 10
        d.hydration.alcoholUnitsPerWeek = 20;
        d.hydration.hydrationSigns = 'moderate-dehydration';
        d.biochemistry.ferritinUgPerL = 18;
        d.biochemistry.hba1cMmolPerMol = 82;
        d.biochemistry.egfrMlPerMin = 22;
        d.environment.usesFoodBank = 'yes';
        d.physicalExam.pressureUlcerPresent = 'yes';
        d.physicalExam.pressureUlcerCategory = '3';
        d.physicalExam.handGripStrengthKg = 12;
        d.preferences.therapeuticDiet = 'high-energy-high-protein';
        d.preferences.allergySeverity = 'anaphylaxis';
        d.preferences.foodAllergyDetail = 'Peanuts';
        d.medication.drugNutrientInteraction = 'yes';
        d.medication.enteralNutrition = 'yes';
        d.medication.enteralTubeProblem = 'yes';
        d.history.pregnancyStatus = 'pregnant';
        d.behavioural.capacityConcern = 'yes';
        d.behavioural.safeguardingConcern = 'yes';
        d.plan.overrideCompositeRisk = 'high';
        d.plan.overrideReason = 'Clinical review overrides composite band';
      })
    );
    assert.equal(g.refeedingRisk, 'high');
    assert.equal(g.finalCompositeRisk, 'high');
    assert.equal(g.overrideReason, 'Clinical review overrides composite band');
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-M-BMI'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-M-WL'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-M-INTAKE'));
    assert.ok(g.firedRules.some((r) => r.ruleId === 'R-REFEED-M-HISTORY'));

    const flagIds = new Set(g.flags.map((f) => f.flagId));
    for (const id of [
      'F-MICRONUTRIENT-DEFICIENCY-001',
      'F-DEHYDRATION-RISK-001',
      'F-FOOD-INSECURITY-001',
      'F-PRESSURE-ULCER-001',
      'F-SARCOPENIA-RISK-001',
      'F-UNCONTROLLED-DIABETES-001',
      'F-RENAL-DIETARY-CONFLICT-001',
      'F-DRUG-NUTRIENT-INTERACTION-001',
      'F-ALLERGY-ANAPHYLAXIS-RISK-001',
      'F-ENTERAL-TUBE-COMPLICATION-001',
      'F-ALCOHOL-EXCESS-001',
      'F-PREGNANCY-LACTATION-001',
      'F-PAEDIATRIC-001',
      'F-CAPACITY-CONCERN-001',
      'F-SAFEGUARDING-001'
    ]) {
      assert.ok(flagIds.has(id), `expected flag ${id}`);
    }

    if (typeof engine.compositeRiskDisplay === 'function') {
      assert.equal(engine.compositeRiskDisplay({ finalCompositeRisk: 'high', compositeProvisional: false }), 'High risk');
      assert.equal(engine.compositeRiskDisplay({ finalCompositeRisk: 'high', compositeProvisional: true }), 'At least: High risk');
    }
    if (typeof engine.mustTotalDisplay === 'function') {
      assert.equal(engine.mustTotalDisplay({ mustScore: 2, mustMinimumScore: 2 }), '2 / 6');
      assert.equal(engine.mustTotalDisplay({ mustScore: null, mustMinimumScore: 1 }), 'At least 1 / 6');
      assert.equal(engine.mustTotalDisplay({ mustScore: null, mustMinimumScore: 0 }), 'Incomplete');
    }
    if (typeof engine.mustStepDisplay === 'function') {
      assert.equal(engine.mustStepDisplay(null), 'Not answered');
      assert.equal(engine.mustStepDisplay(1), '1');
    }
  }
};
