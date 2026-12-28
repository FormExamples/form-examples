'use strict';

const assert = require('node:assert/strict');

module.exports = (engine, personas, side) => {
  const base = personas.find((p) => p.name === 'eligible').state;
  const today = new Date();
  const born = (age) => (today.getUTCFullYear() - age) + '-01-01';
  const daysAgo = (days) => new Date(today.getTime() - days * 86400000).toISOString().slice(0, 10);
  base.donorDemographics.dateOfBirth = born(35);
  base.donorDemographics.lastDonationDate = daysAgo(120);
  const permanent = 'permanently-deferred';
  const temporary = 'temporarily-deferred';

  function check(changes, status, rule, ...flags) {
    const data = structuredClone(base);
    for (const [section, values] of Object.entries(changes)) Object.assign(data[section], values);
    const result = side === 'svelte' ? engine.calculateDonorGrade(data) : engine.gradeDonor(data);
    const why = JSON.stringify(changes);
    assert.equal(result.eligibilityStatus, status, why);
    assert.deepEqual(result.firedRules.map((r) => r.id), rule ? ['DSG-' + rule] : [], why);
    const raised = (result.additionalFlags ?? engine.detectAdditionalFlags(data)).map((f) => f.priority + ':' + f.id);
    assert.deepEqual(raised.sort(), flags.map((s) => s.replace(':', ':FLAG-')).sort(), why);
    return result;
  }

  // Each entry independently checks the rule, status and all additional flags.
  const groups = {
    generalHealth: [
      ['feelingWellToday', 'no', 'HEALTH-001', 'high:HEALTH-002'],
      ['adequateSleep', 'no', 'HEALTH-002'],
      ['adequateMealAndFluids', 'no', 'HEALTH-003'],
      ['feelingFaintOrUnwell', 'yes', 'HEALTH-004', 'critical:HEALTH-001'],
    ],
    medicalHistory: [
      ['hivPositive', 'yes', 'MED-001', 'critical:MED-INF-001', permanent],
      ['hepatitisBOrC', 'yes', 'MED-002', 'critical:MED-INF-001', permanent],
      ['htlv', 'yes', 'MED-003', 'critical:MED-INF-001', permanent],
      ['cjdFamilyHistory', 'yes', 'MED-004', 'high:MED-CJD-001', permanent],
      ['receivedPituitaryHormone', 'yes', 'MED-005', 'high:MED-CJD-001', permanent],
      ['receivedDuraMaterGraft', 'yes', 'MED-006', 'high:MED-CJD-001', permanent],
      ['bleedingOrClottingDisorder', 'yes', 'MED-007', 'high:MED-BLEED-001', permanent],
      ['diabetesOnInsulin', 'yes', 'MED-008', 'medium:MED-DM-001', permanent],
      ['heartOrCirculatoryDisease', 'yes', 'MED-009', 'high:MED-CV-001', permanent],
      ['cancer', 'yes', 'MED-010', 'high:MED-CA-001', permanent],
      ['epilepsyOrSeizures', 'yes', 'MED-011'],
    ],
    recentIllness: [
      ['feverPastTwoWeeks', 'yes', 'ILL-001', 'high:ILL-001'],
      ['infectionPastTwoWeeks', 'yes', 'ILL-002', 'high:ILL-001'],
      ['antibioticsPastSevenDays', 'yes', 'ILL-003'],
      ['dentalWorkPastWeek', 'yes', 'ILL-004'],
      ['surgeryPastSixMonths', 'yes', 'ILL-005', 'medium:ILL-SURG-001'],
      ['covidPositivePastTwentyEightDays', 'yes', 'ILL-006', 'high:ILL-COVID-001'],
      ['vaccinationPastFourWeeks', 'yes', 'ILL-007'],
    ],
    travelHistory: [
      ['malariaAreaPastTwelveMonths', 'yes', 'TRAVEL-001', 'high:TRAVEL-001'],
      ['westNileVirusAreaPastTwentyEightDays', 'yes', 'TRAVEL-002', 'high:TRAVEL-002'],
      ['ukResidence1980To1996Over12Months', 'yes', 'TRAVEL-003', 'high:TRAVEL-VCJD-001', permanent],
      ['bloodTransfusionInUk', 'yes', 'TRAVEL-004', 'critical:TRAVEL-TX-001', permanent],
    ],
    lifestyleRisk: [
      ['ivDrugUseEver', 'yes', 'LIFE-001', 'critical:LIFE-IVDU-001', permanent],
      ['sexWithIvDrugUser', 'yes', 'LIFE-002', 'high:LIFE-SEX-001'],
      ['sexInExchangePastTwelveMonths', 'yes', 'LIFE-003', 'high:LIFE-SEX-001'],
      ['sexWithNewPartnerPastThreeMonths', 'yes', 'LIFE-004', 'high:LIFE-SEX-001'],
      ['multipleSexualPartnersPastThreeMonths', 'yes', 'LIFE-005', 'high:LIFE-SEX-001'],
      ['tattooOrPiercingPastFourMonths', 'yes', 'LIFE-006', 'medium:LIFE-SKIN-001'],
      ['acupuncturePastFourMonths', 'yes', 'LIFE-007', 'medium:LIFE-SKIN-001'],
      ['bodyOrEarPiercingPastFourMonths', 'yes', 'LIFE-008', 'medium:LIFE-SKIN-001'],
      ['incarceratedPastTwelveMonths', 'yes', 'LIFE-009', 'medium:LIFE-INC-001'],
    ],
    pregnancyTransfusion: [
      ['currentlyPregnant', 'yes', 'PREG-001', 'critical:PREG-001'],
      ['pregnancyPastSixMonths', 'yes', 'PREG-002', 'high:PREG-002'],
      ['breastfeeding', 'yes', 'PREG-003', 'medium:PREG-003'],
      ['receivedTransfusionEver', 'yes', 'PREG-004', 'critical:PREG-TX-001', permanent],
      ['receivedTransplantEver', 'yes', 'PREG-005', 'critical:PREG-TR-001', permanent],
    ],
    informedConsent: [
      ['understoodInformation', 'no', 'CONS-001', 'medium:CONS-002'],
      ['consentToDonate', 'no', 'CONS-002', 'medium:CONS-003'],
      ['consentToTesting', 'no', 'CONS-003', 'critical:CONS-001', permanent],
    ],
  };
  for (const [section, cases] of Object.entries(groups)) {
    for (const [field, value, rule, flag, status = temporary] of cases) {
      const changes = { [section]: { [field]: value } };
      if (section === 'pregnancyTransfusion') changes.donorDemographics = { sex: 'female' };
      check(changes, status, rule, ...(flag ? [flag] : []));
    }
  }

  check({ medicalHistory: { currentMedications: [{ name: 'Example' }] } }, 'eligible', null, 'medium:MED-RX-001');
  check({ donorDemographics: { dateOfBirth: born(16) } }, temporary, 'AGE-001', 'critical:AGE-001');
  check({ donorDemographics: { dateOfBirth: born(66), donorType: 'first-time', lastDonationDate: '' } },
    temporary, 'AGE-002', 'high:AGE-002');
  check({ donorDemographics: { dateOfBirth: born(71) } }, temporary, 'AGE-003');
  check({ donorDemographics: { weight: 49.9 } }, temporary, 'WEIGHT-001', 'high:WEIGHT-001');
  check({ donorDemographics: { weight: 50 } }, 'eligible');
  for (const [sex, interval, min] of [['male', 84, 13.5], ['female', 112, 12.5]]) {
    const recent = check({ donorDemographics: { sex, lastDonationDate: daysAgo(interval - 1) } }, temporary, 'INTERVAL-001');
    assert.equal(recent.deferralWindow, '1 more day');
    check({ donorDemographics: { sex, lastDonationDate: daysAgo(interval) } }, 'eligible');
    check({ donorDemographics: { sex }, vitalSigns: { hemoglobin: min - 0.1 } }, temporary, 'VITAL-001', 'high:VITAL-HB-001');
    check({ donorDemographics: { sex }, vitalSigns: { hemoglobin: min } }, 'eligible', null, 'low:VITAL-HB-002');
  }
  for (const [field, normal, abnormal, rule, flag] of [
    ['systolicBp', [100, 180], [99, 181], 'VITAL-002', 'high:VITAL-BP-001'],
    ['diastolicBp', [60, 100], [59, 101], 'VITAL-003', 'high:VITAL-BP-002'],
    ['pulseBpm', [50, 100], [49, 101], 'VITAL-004', 'high:VITAL-P-001'],
    ['temperatureCelsius', [37.5], [37.6], 'VITAL-005', 'high:VITAL-T-001'],
  ]) {
    for (const value of [null, ...normal]) check({ vitalSigns: { [field]: value } }, 'eligible');
    for (const value of abnormal) check({ vitalSigns: { [field]: value } }, temporary, rule, flag);
  }
  for (const field of ['dateOfBirth', 'lastDonationDate']) {
    for (const value of ['', 'invalid', '2025-02-29', daysAgo(-1)]) {
      check({ donorDemographics: { [field]: value } }, '', null, 'low:INCOMPLETE-001');
    }
  }
  const missing = { currentlyPregnant: '', pregnancyPastSixMonths: '', breastfeeding: '' };
  check({ pregnancyTransfusion: missing }, 'eligible');
  check({ donorDemographics: { sex: 'female' }, pregnancyTransfusion: missing }, '', null, 'low:INCOMPLETE-001');
  const partial = { vitalSigns: { hemoglobin: null } };
  assert.equal(check({ ...partial, donorDemographics: { weight: 45 } },
    temporary, 'WEIGHT-001', 'high:WEIGHT-001', 'low:INCOMPLETE-001').provisional, true);
  assert.equal(check({ ...partial, medicalHistory: { hivPositive: 'yes' } },
    permanent, 'MED-001', 'critical:MED-INF-001', 'low:INCOMPLETE-001').provisional, false);
};
