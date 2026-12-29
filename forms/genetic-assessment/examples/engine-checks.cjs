'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const { state: low } = personas.find((p) => p.name === 'low-risk-isolated-birth-defect');
  const gradeFn = engine.calculateRisk || engine.calculateRiskScore;

  function run(mut) {
    const s = structuredClone(low);
    mut(s);
    const grade = gradeFn(s);
    const flags = engine.detectAdditionalFlags(s);
    return { grade, flags };
  }

  // Exercise all personal, cancer, pedigree, CVD, neuro, reproductive, ethnic, VUS, carrier, emergency rules & flags
  {
    const { grade, flags } = run((s) => {
      s.referralInformation.urgency = 'emergency';
      s.personalMedicalHistory.developmentalDelay = 'yes';
      s.personalMedicalHistory.intellectualDisability = 'yes';
      s.personalMedicalHistory.multipleAnomalies = 'yes';
      s.personalMedicalHistory.chromosomalCondition = 'yes';
      s.personalMedicalHistory.knownGeneticCondition = 'yes';
      s.cancerHistory.personalCancerHistory = 'yes';
      s.cancerHistory.ageAtDiagnosis = 35;
      s.cancerHistory.multiplePrimaryCancers = 'yes';
      s.familyPedigree.mother.deceased = 'yes';
      s.familyPedigree.mother.conditions = 'Lynch syndrome';
      s.familyPedigree.mother.cancers = 'colon';
      s.familyPedigree.father.cancers = 'prostate';
      s.cardiovascularGenetics.familialHypercholesterolemia = 'yes';
      s.cardiovascularGenetics.cardiomyopathy = 'yes';
      s.cardiovascularGenetics.suddenCardiacDeath = 'yes';
      s.neurogenetics.huntington = 'yes';
      s.neurogenetics.alzheimersEarly = 'yes';
      s.neurogenetics.muscularDystrophy = 'yes';
      s.reproductiveGenetics.recurrentMiscarriages = 'yes';
      s.reproductiveGenetics.previousAffectedChild = 'yes';
      s.reproductiveGenetics.consanguinity = 'yes';
      s.reproductiveGenetics.carrierStatus = 'yes';
      s.ethnicBackground.ashkenaziJewish = 'yes';
      s.geneticTestingHistory.variantsOfUncertainSignificance = 'yes';
    });
    assert.equal(grade.riskLevel, 'High');
    for (const id of [
      'RISK-DELAY-001',
      'RISK-INTEL-001',
      'RISK-ANOM-001',
      'RISK-CHROMO-001',
      'RISK-CANCER-003',
      'RISK-FAMILY-002',
      'RISK-CVD-001',
      'RISK-CVD-002',
      'RISK-NEURO-001',
      'RISK-NEURO-002',
      'RISK-NEURO-003',
      'RISK-REPRO-002',
      'RISK-CONSANG-001',
      'RISK-ETHNIC-001',
      'RISK-VUS-001',
      'RISK-CARRIER-001'
    ]) {
      assert.ok(grade.firedRules.some((r) => r.id === id), `expected rule ${id}`);
    }
    for (const id of [
      'FLAG-CONSANG-001',
      'FLAG-ASHKENAZI-001',
      'FLAG-MULTI-CANCER-001',
      'FLAG-VUS-001',
      'FLAG-HUNTINGTON-001',
      'FLAG-AFFECTED-CHILD-001',
      'FLAG-CHROMO-001',
      'FLAG-URGENT-001'
    ]) {
      assert.ok(flags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Conditional omission: personalCancerHistory = 'yes' without ageAtDiagnosis
  {
    const { grade, flags } = run((s) => {
      s.personalMedicalHistory.birthDefects = 'no';
      s.cancerHistory.personalCancerHistory = 'yes';
      s.cancerHistory.ageAtDiagnosis = null;
    });
    assert.equal(grade.riskScore, null);
    assert.equal(grade.riskLevel, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }

  // Both consanguinity fields blank -> incomplete
  {
    const { grade, flags } = run((s) => {
      s.reproductiveGenetics.consanguinity = '';
      s.ethnicBackground.consanguinity = '';
    });
    assert.equal(grade.riskLevel, '');
    assert.ok(flags.some((f) => f.id === 'FLAG-INCOMPLETE-001'));
  }
};
