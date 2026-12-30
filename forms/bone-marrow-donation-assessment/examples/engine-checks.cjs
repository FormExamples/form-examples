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

  // Broad set of donor flags + assessor override more permissive than suggested (FLAG-CE-005).
  {
    const s = clone((d) => {
      d.demographics.dateOfBirth = '2012-01-01';
      d.demographics.bmi = 36;
      d.donorRegistrationHlaTyping.crossmatchResult = 'positive';
      d.donorRegistrationHlaTyping.hlaMatchLevel = '7-of-10';
      d.medicalHistory.hasMalignancy = 'yes';
      d.medicalHistory.hasBleedingDisorder = 'yes';
      d.medicalHistory.hasAutoimmuneDisease = 'yes';
      d.medicalHistory.hasCardiovascularDisease = 'yes';
      d.medicalHistory.hasRenalDisease = 'yes';
      d.medicalHistory.drugAllergies = 'Penicillin';
      d.physicalExamination.generalAppearance = 'acutely-unwell';
      d.physicalExamination.oxygenSaturation = 92;
      d.physicalExamination.cardiovascularExamination = 'abnormal';
      d.physicalExamination.respiratoryExamination = 'abnormal';
      d.physicalExamination.posteriorIliacCrestAssessment = 'unsuitable';
      d.physicalExamination.venousAccessAssessment = 'poor';
      d.haematologicalAssessment.haemoglobin = 9.2;
      d.haematologicalAssessment.plateletCount = 110;
      d.haematologicalAssessment.coagulationScreen = 'abnormal';
      d.haematologicalAssessment.liverFunction = 'abnormal';
      d.haematologicalAssessment.creatinine = 140;
      d.infectiousDiseaseScreening.hivStatus = 'positive';
      d.infectiousDiseaseScreening.hepatitisBCoreAntibody = 'positive';
      d.infectiousDiseaseScreening.recentInfection = 'yes';
      d.infectiousDiseaseScreening.recentTravel = 'yes';
      d.infectiousDiseaseScreening.vaccinationUpToDate = 'no';
      d.anaestheticAssessment.asaGrade = 'III';
      d.anaestheticAssessment.anaestheticComplications = 'yes';
      d.anaestheticAssessment.mallampatiScore = 'III';
      d.anaestheticAssessment.airwayConcerns = 'yes';
      d.anaestheticAssessment.familyAnaestheticProblems = 'yes';
      d.anaestheticAssessment.smokingStatus = 'current';
      d.anaestheticAssessment.alcoholUse = 'heavy';
      d.collectionMethodAssessment.gcsfEligible = 'no';
      d.collectionMethodAssessment.venousAccessSuitableForApheresis = 'no';
      d.collectionMethodAssessment.centralLineRequired = 'yes';
      d.psychologicalReadiness.coercionConcerns = 'yes';
      d.psychologicalReadiness.understandsProcedure = 'no';
      d.psychologicalReadiness.willingToProceed = 'no';
      d.psychologicalReadiness.voluntaryDecision = 'no';
      d.psychologicalReadiness.anxietyAboutProcedure = 'severe';
      d.psychologicalReadiness.supportNetwork = 'no';
      d.psychologicalReadiness.donorAdvocateConsulted = 'no';
      d.consentEligibility.informedConsentGiven = 'no';
      d.consentEligibility.questionsAnswered = 'no';
      d.consentEligibility.eligibilityDecision = 'suitable';
    });
    const g = engine.gradeDonor(s);
    assert.equal(g.suggestedEligibility, 'unsuitable');
    assert.equal(g.eligibility, 'suitable');
    for (const id of [
      'FLAG-CE-005',
      'FLAG-HLA-001',
      'FLAG-HLA-002',
      'FLAG-DM-001',
      'FLAG-DM-003',
      'FLAG-MH-001',
      'FLAG-MH-002',
      'FLAG-MH-003',
      'FLAG-MH-004',
      'FLAG-MH-005',
      'FLAG-MH-006',
      'FLAG-PE-001',
      'FLAG-PE-002',
      'FLAG-PE-003',
      'FLAG-PE-004',
      'FLAG-PE-005',
      'FLAG-PE-006',
      'FLAG-HM-001',
      'FLAG-HM-003',
      'FLAG-HM-004',
      'FLAG-HM-005',
      'FLAG-HM-006',
      'FLAG-ID-HIV',
      'FLAG-ID-HBCAB',
      'FLAG-ID-007',
      'FLAG-ID-008',
      'FLAG-ID-009',
      'FLAG-AN-001',
      'FLAG-AN-002',
      'FLAG-AN-003',
      'FLAG-AN-004',
      'FLAG-AN-005',
      'FLAG-AN-006',
      'FLAG-AN-007',
      'FLAG-CM-001',
      'FLAG-CM-002',
      'FLAG-CM-003',
      'FLAG-PS-001',
      'FLAG-PS-002',
      'FLAG-PS-003',
      'FLAG-PS-005',
      'FLAG-PS-006',
      'FLAG-PS-007',
      'FLAG-PS-008',
      'FLAG-CE-001',
      'FLAG-CE-002'
    ]) {
      assert.ok(g.additionalFlags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Alternate branches: haploidentical, age > 60, Hb 11 (moderate), willingToProceed 'undecided', decision 'unsuitable', previousAnaesthetic 'no'.
  {
    const s = clone((d) => {
      d.demographics.dateOfBirth = '1960-01-01';
      d.donorRegistrationHlaTyping.hlaMatchLevel = 'haploidentical';
      d.haematologicalAssessment.haemoglobin = 11.0;
      d.anaestheticAssessment.previousAnaesthetic = 'no';
      d.anaestheticAssessment.anaestheticComplications = '';
      d.psychologicalReadiness.willingToProceed = 'undecided';
      d.consentEligibility.eligibilityDecision = 'unsuitable';
    });
    const g = engine.gradeDonor(s);
    for (const id of ['FLAG-HLA-003', 'FLAG-DM-002', 'FLAG-HM-002', 'FLAG-PS-004', 'FLAG-CE-003']) {
      assert.ok(g.additionalFlags.some((f) => f.id === id), `expected flag ${id}`);
    }
  }

  // Assessor recorded 'conditionally-suitable' -> FLAG-CE-004.
  {
    const s = clone((d) => {
      d.consentEligibility.eligibilityDecision = 'conditionally-suitable';
    });
    const g = engine.gradeDonor(s);
    assert.ok(g.additionalFlags.some((f) => f.id === 'FLAG-CE-004'));
  }
};
