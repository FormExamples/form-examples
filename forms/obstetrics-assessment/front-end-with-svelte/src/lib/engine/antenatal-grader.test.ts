import { describe, it, expect } from 'vitest';
import { calculateAntenatalRisk } from './antenatal-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { ng201Rules } from './antenatal-rules';
import { calculateEdd } from './utils';
import type { AssessmentData } from './types';

/**
 * A blank assessment with every field at its unanswered default. Defined
 * locally so the engine tests do not depend on the SvelteKit store (which
 * imports `$app/environment`, unavailable under plain Vitest).
 */
function blankAssessment(): AssessmentData {
  return {
    maternalDemographics: {
      givenName: '',
      familyName: '',
      dateOfBirth: '',
      ageAtBooking: null,
      ethnicity: '',
      weight: null,
      height: null,
      bmi: null,
      occupation: '',
      partnerStatus: ''
    },
    obstetricHistory: {
      gravidity: null,
      parity: null,
      previousMiscarriages: null,
      previousTerminations: null,
      previousStillbirths: null,
      previousNeonatalDeaths: null,
      previousPretermBirth: '',
      previousPreEclampsia: '',
      previousGestationalDiabetes: '',
      previousCaesarean: '',
      previousCaesareanCount: null,
      previousShoulderDystocia: '',
      previousPostpartumHaemorrhage: '',
      previousLargeBaby: '',
      previousSmallBaby: '',
      previousCongenitalAnomaly: '',
      obstetricNotes: ''
    },
    medicalHistory: {
      chronicHypertension: '',
      cardiacDisease: '',
      preExistingDiabetes: '',
      thyroidDisease: '',
      renalDisease: '',
      epilepsy: '',
      asthma: '',
      autoimmuneDisease: '',
      hivPositive: '',
      hepatitis: '',
      previousVte: '',
      thrombophilia: '',
      mentalHealthHistory: '',
      bariatricSurgery: '',
      otherMedicalConditions: '',
      currentMedications: ''
    },
    currentPregnancy: {
      lastMenstrualPeriod: '',
      estimatedDueDate: '',
      datingScanDate: '',
      gestationWeeks: null,
      gestationDays: null,
      multiplePregnancy: '',
      chorionicity: '',
      ivfConception: '',
      folicAcidPreconception: '',
      firstAntenatalContact: '',
      bookingDate: ''
    },
    lifestyleSocialFactors: {
      smokingStatus: '',
      cigarettesPerDay: null,
      alcoholUse: '',
      substanceUse: '',
      domesticAbuse: '',
      safeguardingConcerns: '',
      housingInsecurity: '',
      financialDifficulty: '',
      requiresInterpreter: '',
      interpreterLanguage: '',
      asylumOrRefugee: '',
      femaleGenitalMutilation: '',
      socialNotes: ''
    },
    screeningResults: {
      combinedTestResult: '',
      combinedTestRisk: '',
      anomalyScanCompleted: '',
      anomalyScanFindings: '',
      gttResult: '',
      gttFasting: null,
      gttTwoHour: null,
      bloodGroup: '',
      rhesusStatus: '',
      antibodyScreenPositive: '',
      infectionScreenAbnormal: '',
      infectionScreenDetails: '',
      haemoglobin: '',
      screeningNotes: ''
    },
    mentalHealthAssessment: {
      whooley1: '',
      whooley2: '',
      gad2Q1: '',
      gad2Q2: '',
      previousPostnatalDepression: '',
      previousSevereMentalIllness: '',
      currentlyOnPsychotropicMeds: '',
      selfHarmIdeation: '',
      mentalHealthNotes: ''
    },
    fetalAssessment: {
      fundalHeight: null,
      fetalLie: '',
      fetalPresentation: '',
      engaged: '',
      fetalMovementsReported: '',
      fetalHeartRate: null,
      reducedFetalMovements: '',
      growthConcern: '',
      growthConcernDetails: '',
      fetalNotes: ''
    },
    birthPreferences: {
      preferredBirthSetting: '',
      preferredAnalgesia: '',
      birthPartnerPlanned: '',
      birthPlanCompleted: '',
      feedingChoiceBreast: '',
      feedingChoiceFormula: '',
      vbacRequested: '',
      birthPreferenceNotes: ''
    },
    carePlanFollowup: {
      recommendedCarePathway: '',
      consultantReferralRequired: '',
      mentalHealthReferralRequired: '',
      safeguardingReferralRequired: '',
      aspirinProphylaxisIndicated: '',
      vteProphylaxisIndicated: '',
      nextAppointmentDate: '',
      carePlanNotes: ''
    }
  };
}

/** A low-risk pregnancy: no obstetric, medical, or social risk factors. */
function lowRiskPregnancy(): AssessmentData {
  const d = blankAssessment();
  d.maternalDemographics.givenName = 'Anna';
  d.maternalDemographics.familyName = 'Brown';
  d.maternalDemographics.dateOfBirth = '1996-03-20';
  d.maternalDemographics.ageAtBooking = 30;
  d.maternalDemographics.bmi = 23;
  d.obstetricHistory.gravidity = 2;
  d.obstetricHistory.parity = 1;
  d.obstetricHistory.previousMiscarriages = 0;
  d.lifestyleSocialFactors.smokingStatus = 'never';
  d.lifestyleSocialFactors.alcoholUse = 'none';
  d.lifestyleSocialFactors.substanceUse = 'none';
  d.currentPregnancy.gestationWeeks = 12;
  d.currentPregnancy.gestationDays = 0;
  d.obstetricHistory.previousStillbirths = 0;
  d.obstetricHistory.previousNeonatalDeaths = 0;
  d.mentalHealthAssessment.gad2Q1 = 'not-at-all';
  d.mentalHealthAssessment.gad2Q2 = 'not-at-all';
  // Every yes or no question that a rule reads.
  const answerNo = (section: object, fields: string[]) =>
    Object.assign(section, Object.fromEntries(fields.map((f) => [f, 'no'])));
  answerNo(d.obstetricHistory, [
    ...['previousPretermBirth', 'previousPreEclampsia', 'previousGestationalDiabetes'],
    ...['previousCaesarean', 'previousShoulderDystocia', 'previousPostpartumHaemorrhage'],
    'previousCongenitalAnomaly'
  ]);
  answerNo(d.medicalHistory, [
    ...['cardiacDisease', 'preExistingDiabetes', 'chronicHypertension', 'renalDisease'],
    ...['previousVte', 'thrombophilia', 'hivPositive', 'autoimmuneDisease', 'epilepsy'],
    ...['thyroidDisease', 'hepatitis', 'bariatricSurgery']
  ]);
  answerNo(d.currentPregnancy, ['multiplePregnancy', 'ivfConception']);
  answerNo(d.lifestyleSocialFactors, [
    ...['domesticAbuse', 'safeguardingConcerns', 'femaleGenitalMutilation'],
    ...['asylumOrRefugee', 'housingInsecurity']
  ]);
  answerNo(d.screeningResults, ['antibodyScreenPositive', 'infectionScreenAbnormal']);
  answerNo(d.mentalHealthAssessment, [
    ...['whooley1', 'whooley2', 'previousPostnatalDepression'],
    ...['previousSevereMentalIllness', 'selfHarmIdeation']
  ]);
  return d;
}

describe('NG201 Antenatal Risk Grader', () => {
  it('returns low risk for a pregnancy with no risk factors', () => {
    const result = calculateAntenatalRisk(lowRiskPregnancy());
    expect(result.riskLevel).toBe('low');
    expect(result.firedRules).toHaveLength(0);
  });

  it('withholds the level while unanswered questions could raise it', () => {
    expect(calculateAntenatalRisk(blankAssessment()).riskLevel).toBe('');
    const d = lowRiskPregnancy();
    d.medicalHistory.cardiacDisease = '';
    const result = calculateAntenatalRisk(d);
    expect(result.riskLevel).toBe('');
    const flag = result.additionalFlags.find((f) => f.id === 'FLAG-INCOMPLETE-001');
    expect(flag?.message).toBe('1 risk question unanswered - Medical history: 1.');
    d.maternalDemographics.ageAtBooking = 37;
    expect(calculateAntenatalRisk(d)).toMatchObject({ riskLevel: 'moderate', provisional: true });
  });

  it('needs the anomaly scan findings only once the scan is overdue', () => {
    const d = lowRiskPregnancy();
    d.screeningResults.combinedTestResult = 'lower-chance';
    d.currentPregnancy.gestationWeeks = 20;
    d.currentPregnancy.gestationDays = 6;
    expect(calculateAntenatalRisk(d).riskLevel).toBe('low');
    d.currentPregnancy.gestationWeeks = 21;
    d.currentPregnancy.gestationDays = 0;
    expect(calculateAntenatalRisk(d).riskLevel).toBe('');
  });

  it('returns moderate risk for maternal age 35-39 plus current smoking', () => {
    const d = lowRiskPregnancy();
    d.maternalDemographics.ageAtBooking = 37;
    d.lifestyleSocialFactors.smokingStatus = 'current';
    const result = calculateAntenatalRisk(d);
    expect(result.riskLevel).toBe('moderate');
    expect(result.firedRules.some((r) => r.id === 'NG201-AGE-002')).toBe(true);
    expect(result.firedRules.some((r) => r.id === 'NG201-SOCIAL-001')).toBe(true);
  });

  it('returns high risk for pre-existing diabetes', () => {
    const d = lowRiskPregnancy();
    d.medicalHistory.preExistingDiabetes = 'yes';
    const result = calculateAntenatalRisk(d);
    expect(result.riskLevel).toBe('high');
    expect(result.firedRules.some((r) => r.risk === 'high')).toBe(true);
  });

  it('returns high risk for a multiple pregnancy with previous pre-eclampsia', () => {
    const d = lowRiskPregnancy();
    d.currentPregnancy.multiplePregnancy = 'yes';
    d.obstetricHistory.previousPreEclampsia = 'yes';
    const result = calculateAntenatalRisk(d);
    expect(result.riskLevel).toBe('high');
    expect(result.firedRules.some((r) => r.id === 'NG201-PREG-001')).toBe(true);
    expect(result.firedRules.some((r) => r.id === 'NG201-OBS-002')).toBe(true);
  });

  it('sorts fired rules high-risk first', () => {
    const d = lowRiskPregnancy();
    d.maternalDemographics.ageAtBooking = 37; // moderate
    d.medicalHistory.cardiacDisease = 'yes'; // high
    const result = calculateAntenatalRisk(d);
    expect(result.firedRules[0].risk).toBe('high');
  });

  it('all rule IDs are unique', () => {
    const ids = ng201Rules.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('counts answered inputs', () => {
    const result = calculateAntenatalRisk(lowRiskPregnancy());
    expect(result.answeredCount).toBeGreaterThan(0);
  });
});

describe('Antenatal Flagged Issues Detection', () => {
  it('returns no flags for a low-risk pregnancy', () => {
    const flags = detectAdditionalFlags(lowRiskPregnancy());
    expect(flags).toHaveLength(0);
  });

  it('raises an urgent flag for disclosed self-harm ideation', () => {
    const d = lowRiskPregnancy();
    d.mentalHealthAssessment.selfHarmIdeation = 'yes';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-MH-001' && f.priority === 'critical')).toBe(true);
  });

  it('raises an urgent flag for domestic abuse', () => {
    const d = lowRiskPregnancy();
    d.lifestyleSocialFactors.domesticAbuse = 'yes';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-SAFEGUARD-001')).toBe(true);
  });

  it('flags an aspirin indication for previous pre-eclampsia', () => {
    const d = lowRiskPregnancy();
    d.obstetricHistory.previousPreEclampsia = 'yes';
    const flags = detectAdditionalFlags(d);
    expect(flags.some((f) => f.id === 'FLAG-OBS-001')).toBe(true);
  });

  it('sorts flags by priority (urgent first)', () => {
    const d = lowRiskPregnancy();
    d.mentalHealthAssessment.selfHarmIdeation = 'yes'; // urgent
    d.obstetricHistory.previousGestationalDiabetes = 'yes'; // medium
    const flags = detectAdditionalFlags(d);
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    const priorities = flags.map((f) => order[f.priority]);
    expect(priorities).toEqual([...priorities].sort((a, b) => a - b));
  });
});

describe('calculateEdd', () => {
  it('adds 280 days in any time zone and across a clock change', () => {
    const zone = process.env.TZ;
    for (const tz of ['Europe/London', 'America/New_York', 'Pacific/Auckland', 'UTC']) {
      process.env.TZ = tz;
      expect(calculateEdd('2026-01-01')).toBe('2026-10-08');
      expect(calculateEdd('2026-06-30')).toBe('2027-04-06');
    }
    process.env.TZ = zone;
  });
});
