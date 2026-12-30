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

function domainOf(result, key) {
  return result.domains.find((d) => d.domain === key);
}

module.exports = function check(engine) {
  const fit = personas[0].state;

  // Female anaemia (R-ANAEMIA-2), moderate HbA1c without diabetes diagnosis (R-GLYC-1 + F-UNDIAGNOSED-DIABETES-001),
  // high alcohol units (R-ALCOHOL-1), MUST 5-10% weight loss + acute disease (2), CPET AT < 11 (R-FITNESS-4),
  // EF < 40 (R-CARDIORESP-3), pregnancy + malignant hyperthermia flags, and ungated (no plannedSurgeryDate).
  {
    const d = clone(fit);
    d.patient.sex = 'female';
    d.procedure.plannedSurgeryDate = '';
    d.anaemia.haemoglobinGPerL = 112;
    d.glycaemic.diabetesType = 'none';
    d.glycaemic.hba1cMmolPerMol = 54;
    d.alcohol.alcoholUnitsPerWeek = 20;
    d.nutrition.usualWeightAsKg = 80;
    d.nutrition.weightAsKg = 74;
    d.nutrition.acutelyIll = 'yes';
    d.nutrition.noNutritionalIntakeOver5Days = 'yes';
    d.fitness.cpetAnaerobicThreshold = 9.5;
    d.cardioresp.ejectionFractionPercent = 35;
    d.history.pregnancyStatus = 'pregnant';
    d.history.malignantHyperthermiaHistory = 'yes';

    const r = engine.calculateOptimization(d);
    assert.equal(r.weeksToSurgery, null);
    assert.equal(domainOf(r, 'anaemia').ruleId, 'R-ANAEMIA-2');
    assert.equal(domainOf(r, 'anaemia').status, 'action-required');
    assert.equal(domainOf(r, 'glycaemic-control').ruleId, 'R-GLYC-1');
    assert.equal(domainOf(r, 'alcohol').ruleId, 'R-ALCOHOL-1');
    assert.equal(domainOf(r, 'physical-fitness').ruleId, 'R-FITNESS-4');
    assert.equal(domainOf(r, 'cardiorespiratory').ruleId, 'R-CARDIORESP-3');
    const flagIds = r.flags.map((f) => f.flagId);
    assert.ok(flagIds.includes('F-UNDIAGNOSED-DIABETES-001'));
    assert.ok(flagIds.includes('F-PREGNANCY-001'));
    assert.ok(flagIds.includes('F-PRIOR-ANAESTHETIC-COMPLICATION-001'));
  }

  // Absolute iron deficiency (R-ANAEMIA-3), female AUDIT-C >= 4 (R-ALCOHOL-3),
  // DASI < 34 (R-FITNESS-2), uncontrolled asthma (R-CARDIORESP-2), paediatric flag (age < 16).
  {
    const d = clone(fit);
    d.patient.sex = 'female';
    d.patient.birthDate = '2014-05-01';
    d.anaemia.haemoglobinGPerL = 132;
    d.anaemia.ferritinUgPerL = 18;
    d.alcohol.alcoholUnitsPerWeek = 8;
    d.alcohol.auditCFrequency = 2;
    d.alcohol.auditCTypicalQuantity = 1;
    d.alcohol.auditCBingeFrequency = 1;
    d.fitness.metabolicEquivalents = 5;
    d.fitness.dukeActivityStatusIndex = 28;
    d.cardioresp.asthmaControl = 'uncontrolled';

    const r = engine.calculateOptimization(d);
    assert.equal(domainOf(r, 'anaemia').ruleId, 'R-ANAEMIA-3');
    assert.equal(domainOf(r, 'alcohol').ruleId, 'R-ALCOHOL-3');
    assert.equal(domainOf(r, 'physical-fitness').ruleId, 'R-FITNESS-2');
    assert.equal(domainOf(r, 'cardiorespiratory').ruleId, 'R-CARDIORESP-2');
    assert.ok(r.flags.some((f) => f.flagId === 'F-PAEDIATRIC-001'));
  }

  // Functional iron deficiency (R-ANAEMIA-4), 6MWT < 400 (R-FITNESS-3), SpO2 < 92 (R-CARDIORESP-5).
  {
    const d = clone(fit);
    d.anaemia.haemoglobinGPerL = 135;
    d.anaemia.ferritinUgPerL = 60;
    d.anaemia.transferrinSaturationPercent = 15;
    d.fitness.metabolicEquivalents = 5;
    d.fitness.dukeActivityStatusIndex = 40;
    d.fitness.sixMinuteWalkMetres = 320;
    d.cardioresp.oxygenSaturationPercent = 89;

    const r = engine.calculateOptimization(d);
    assert.equal(domainOf(r, 'anaemia').ruleId, 'R-ANAEMIA-4');
    assert.equal(domainOf(r, 'physical-fitness').ruleId, 'R-FITNESS-3');
    assert.equal(domainOf(r, 'cardiorespiratory').ruleId, 'R-CARDIORESP-5');
  }

  // Unassessed STOP-BANG >= 5 (R-CARDIORESP-4).
  {
    const d = clone(fit);
    d.cardioresp.stopBangScore = 6;
    d.cardioresp.sleepApnoeaDiagnosis = 'no';

    const r = engine.calculateOptimization(d);
    assert.equal(domainOf(r, 'cardiorespiratory').ruleId, 'R-CARDIORESP-4');
    assert.ok(r.flags.some((f) => f.flagId === 'F-OSA-UNASSESSED-001'));
  }

  // Male anaemia 80..129 (R-ANAEMIA-1), METs < 4 (R-FITNESS-1), hypertension >= 180/110 (R-CARDIORESP-1).
  {
    const d = clone(fit);
    d.patient.sex = 'male';
    d.anaemia.haemoglobinGPerL = 122;
    d.fitness.cpetAnaerobicThreshold = null;
    d.fitness.metabolicEquivalents = 3;
    d.cardioresp.ejectionFractionPercent = null;
    d.cardioresp.systolicBp = 186;

    const r = engine.calculateOptimization(d);
    assert.equal(domainOf(r, 'anaemia').ruleId, 'R-ANAEMIA-1');
    assert.equal(domainOf(r, 'physical-fitness').ruleId, 'R-FITNESS-1');
    assert.equal(domainOf(r, 'cardiorespiratory').ruleId, 'R-CARDIORESP-1');
  }
};
