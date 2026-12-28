'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas) => {
  const deceased = personas.find((p) => p.name === 'suitable-low-risk').state;
  const born = (age) => (new Date().getUTCFullYear() - age) + '-01-01';
  deceased.demographics.dateOfBirth = born(40);
  const living = structuredClone(deceased);
  living.donorTypeRegistration.donorType = 'living';
  Object.assign(living.surgicalAssessment, { asaGrade: 'I', mallampatiScore: 'I' });
  Object.assign(living.psychologicalAssessment, {
    mentalCapacityConfirmed: 'yes', understandsProcedure: 'yes', understandsRisks: 'yes',
    voluntaryDecision: 'yes', coercionConcerns: 'no', ambivalence: 'no', willingToProceed: 'yes',
  });
  Object.assign(living.ethicalLegalRequirements, {
    htaAct2004Compliant: 'yes', independentAssessorReview: 'yes', informedConsentGiven: 'yes',
    consentFormSigned: 'yes', financialRewardCheck: 'yes',
  });

  // Indexed by the highest fired grade. A grade of zero denotes a withheld result.
  const risk = ['', 'low', 'moderate', 'high', 'critical'];
  const eligibility = ['', 'suitable', 'conditionally-suitable', 'conditionally-suitable', 'unsuitable'];
  function check(base, changes, grade, rule, ...flags) {
    const data = structuredClone(base);
    for (const [section, values] of Object.entries(changes)) Object.assign(data[section], values);
    const result = engine.gradeDonor(data);
    const why = JSON.stringify(changes);
    const rules = rule ? [[rule, grade]] : [];
    if (data.surgicalAssessment.asaGrade === 'I') rules.push(['SU-001', 1]);
    assert.deepEqual(result.firedRules.map((r) => [r.id, r.grade]).sort(), rules.sort(), why);
    assert.equal(result.riskLevel, risk[grade], why);
    assert.equal(result.suggestedEligibility, eligibility[grade], why);
    assert.equal(result.eligibility, data.eligibilityAllocation.eligibilityDecision || eligibility[grade], why);
    const raised = (result.additionalFlags ?? engine.detectAdditionalFlags(data)).map((f) => f.priority + ':' + f.id);
    assert.deepEqual(raised.sort(), flags.map((s) => s.replace(':', ':FLAG-')).sort(), why);
    return result;
  }
  check(living, {}, 1);
  check(deceased, {}, 1);
  const cases = {
    demographics: [
      ['dateOfBirth', born(60), 2, 'DM-002', 'low:DM-002'],
      ['dateOfBirth', born(70), 2, 'DM-002', 'low:DM-002'],
      ['dateOfBirth', born(71), 3, 'DM-001', 'medium:DM-001'],
      ['bmi', 35, 2, 'DM-004', 'medium:DM-004'],
    ],
    medicalHistory: [
      ['hasMalignancy', 'yes', 4, 'MH-001', 'high:MH-001'],
      ['hasCjdRisk', 'yes', 4, 'MH-002', 'high:MH-002'],
      ['hasUncontrolledSepsis', 'yes', 4, 'MH-003', 'high:MH-003'],
      ['hasActiveInfection', 'yes', 3, 'MH-004', 'medium:MH-004'],
      ['hasAutoimmuneDisease', 'yes', 2, 'MH-005', 'medium:MH-005'],
      ['hasDiabetes', 'yes', 2, 'MH-006', 'medium:MH-006'],
      ['hasHypertension', 'yes', 2, 'MH-007', 'low:MH-007'],
      ['hasCardiovascularDisease', 'yes', 3, 'MH-008', 'medium:MH-008'],
      ['ivDrugUseHistory', 'yes', 3, 'MH-009', 'medium:MH-009'],
    ],
    organFunction: [
      ['severeOrganFailure', 'yes', 4, 'OF-001', 'high:OF-001'],
      ['egfr', 59, 3, 'OF-002', 'medium:OF-002'],
      ['egfr', 60, 2, 'OF-003', 'low:OF-003'],
      ['egfr', 90, 1],
      ['alt', 121, 3, 'OF-004', 'medium:OF-004'],
      ['ejectionFraction', 49, 3, 'OF-005', 'medium:OF-005'],
      ['echocardiogram', 'abnormal', 2, 'OF-006'],
      ['pao2Fio2Ratio', 299, 3, 'OF-007', 'medium:OF-006'],
      ['hba1c', 6.6, 2, 'OF-008', 'low:OF-007'],
    ],
    infectiousDiseaseScreening: [
      ['hivStatus', 'positive', 4, 'ID-001', 'high:ID-hivStatus'],
      ['hbsAg', 'positive', 4, 'ID-002', 'high:ID-hbsAg'],
      ['hbcAb', 'positive', 3, 'ID-003', 'high:ID-hbcAb'],
      ['hcvAb', 'positive', 4, 'ID-004', 'high:ID-hcvAb'],
      ['htlvStatus', 'positive', 4, 'ID-005', 'high:ID-htlvStatus'],
      ['syphilisScreen', 'positive', 3, 'ID-006', 'high:ID-syphilisScreen'],
      ['tuberculosisScreen', 'positive', 4, 'ID-007', 'high:ID-tuberculosisScreen'],
      ['recentInfection', 'yes', 2, 'ID-008', 'medium:ID-INF'],
      ['cmvStatus', 'positive', 1, null, 'medium:ID-CMV'],
      ['ebvStatus', 'positive', 1, null, 'medium:ID-EBV'],
      ['recentTravel', 'yes', 1, null, 'low:ID-TRV'],
    ],
    immunologicalAssessment: [
      ['aboCompatibility', 'incompatible', 4, 'IM-001', 'high:IM-001'],
      ['crossmatchResult', 'incompatible', 4, 'IM-002', 'high:IM-002'],
      ['donorSpecificAntibodies', 'yes', 3, 'IM-003', 'medium:IM-003'],
      ['pra', 51, 3, 'IM-004', 'medium:IM-004'],
    ],
    surgicalAssessment: [
      ['asaGrade', 'II', 2, 'SU-002'],
      ['asaGrade', 'III', 3, 'SU-003', 'medium:SU-002'],
      ['asaGrade', 'IV', 4, 'SU-004', 'high:SU-001'],
      ['asaGrade', 'V', 4, 'SU-004', 'high:SU-001'],
      ['anaestheticComplications', 'yes', 3, 'SU-005', 'medium:SU-003'],
      ['mallampatiScore', 'III', 2, 'SU-006', 'medium:SU-004'],
      ['surgicalFitness', 'abnormal', 1, null, 'medium:SU-005'],
      ['smokingStatus', 'current', 1, null, 'low:SU-006'],
      ['alcoholUse', 'heavy', 1, null, 'medium:SU-007'],
    ],
    psychologicalAssessment: [
      ['coercionConcerns', 'yes', 4, 'PS-001', 'high:PS-001'],
      ['mentalCapacityConfirmed', 'no', 4, 'PS-002', 'high:PS-002'],
      ['willingToProceed', 'no', 4, 'PS-003', 'high:PS-003'],
      ['ambivalence', 'yes', 3, 'PS-004', 'medium:PS-004'],
      ['understandsRisks', 'no', 3, 'PS-005', 'medium:PS-005'],
      ['understandsProcedure', 'no', 3, 'PS-005', 'medium:PS-005'],
      ['anxietyAboutProcedure', 'severe', 1, null, 'medium:PS-006'],
      ['supportNetwork', 'no', 1, null, 'low:PS-007'],
    ],
    ethicalLegalRequirements: [
      ['htaAct2004Compliant', 'no', 4, 'EL-001', 'high:EL-001'],
      ['independentAssessorReview', 'no', 3, 'EL-002', 'medium:EL-004'],
      ['informedConsentGiven', 'no', 4, 'EL-003', 'high:EL-002'],
      ['consentFormSigned', 'no', 4, 'EL-003', 'high:EL-002'],
      ['financialRewardCheck', 'no', 4, 'EL-004', 'high:EL-003'],
      ['questionsAnswered', 'no', 1, null, 'medium:EL-005'],
      ['ethicsCommitteeApproval', 'no', 1, null, 'low:EL-006'],
    ],
    eligibilityAllocation: [
      ['eligibilityDecision', 'unsuitable', 1, null, 'high:EA-001'],
      ['eligibilityDecision', 'conditionally-suitable', 1, null, 'medium:EA-002'],
    ],
  };
  for (const [section, rows] of Object.entries(cases)) {
    for (const [field, value, grade, rule, ...flags] of rows) {
      check(living, { [section]: { [field]: value } }, grade, rule, ...flags);
    }
  }
  check(living, { demographics: { dateOfBirth: born(17) } }, 4, 'DM-003', 'high:DM-003');
  for (const dateOfBirth of ['invalid', '2025-02-29', '9999-01-01']) {
    check(deceased, { demographics: { dateOfBirth } }, 0, null, 'medium:INCOMPLETE-001');
  }
  const unpaired = { recipientBloodGroup: '', pra: null, aboCompatibility: '', crossmatchResult: '', donorSpecificAntibodies: '' };
  check(deceased, { immunologicalAssessment: unpaired }, 1);
  check(living, { immunologicalAssessment: unpaired }, 0, null, 'medium:INCOMPLETE-001');
  for (const match of [{ pra: 0 }, { aboCompatibility: 'pending' }, { crossmatchResult: 'pending' },
    { recipientBloodGroup: 'A' }, { hlaMatchLevel: '6-of-6' }, { donorSpecificAntibodies: 'no' }]) {
    check(deceased, { immunologicalAssessment: { ...unpaired, ...match } }, 0, null, 'medium:INCOMPLETE-001');
  }
  check(deceased, { immunologicalAssessment: unpaired, donorTypeRegistration: { recipientName: 'Example' } },
    0, null, 'medium:INCOMPLETE-001');
  const pending = { immunologicalAssessment: { crossmatchResult: 'pending' } };
  const partial = check(deceased, { ...pending, organFunction: { egfr: 59 },
    eligibilityAllocation: { eligibilityDecision: 'suitable' } }, 3, 'OF-002', 'medium:OF-002', 'medium:INCOMPLETE-001');
  assert.equal(partial.provisional, true);
  assert.equal(check(deceased, { ...pending, medicalHistory: { hasCjdRisk: 'yes' } },
    4, 'MH-002', 'high:MH-002', 'medium:INCOMPLETE-001').provisional, false);
};
