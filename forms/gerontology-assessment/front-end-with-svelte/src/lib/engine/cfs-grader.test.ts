import { describe, it, expect } from 'vitest';
import { calculateCFS } from './cfs-grader';
import { detectAdditionalFlags } from './flagged-issues';
import type { AssessmentData } from './types';
import { cfsScoreLabel, cfsSeverityBand, cfsShortLabel } from './utils';

function createFitElderly(): AssessmentData {
  return {
    demographics: {
      givenName: 'Margaret',
      familyName: 'Thompson',
      dateOfBirth: '1955-03-15',
      sex: 'female',
      weight: 65,
      height: 160,
      bmi: 25.4,
      livingSituation: 'independent'
    },
    functionalAssessment: {
      bathingADL: 'independent',
      dressingADL: 'independent',
      toiletingADL: 'independent',
      transferringADL: 'independent',
      feedingADL: 'independent',
      cookingIADL: 'independent',
      cleaningIADL: 'independent',
      shoppingIADL: 'independent',
      financesIADL: 'independent',
      medicationManagementIADL: 'independent',
      clinicalFrailtyScale: '1'
    },
    cognitiveScreen: {
      mmseScore: 28,
      mocaScore: 27,
      orientationIntact: 'yes',
      memoryImpairment: 'no',
      executiveFunctionImpairment: 'no',
      deliriumRisk: 'no',
      cognitiveStatus: 'normal'
    },
    mobilityFalls: {
      gaitAssessment: 'normal',
      balanceAssessment: 'normal',
      fallHistory: 'no',
      fallsLastYear: null,
      fearOfFalling: 'no',
      mobilityAids: 'no',
      mobilityAidType: '',
      timedUpAndGo: null
    },
    nutrition: {
      weightChangeLastSixMonths: 'no',
      weightChangeKg: null,
      weightChangeDirection: '',
      appetite: 'normal',
      swallowingDifficulties: 'no',
      dentalStatus: 'good',
      mnaScore: 26
    },
    polypharmacyReview: {
      numberOfMedications: 2,
      highRiskMedications: 'no',
      highRiskMedicationDetails: '',
      beersCriteriaFlags: 'no',
      beersCriteriaDetails: '',
      medicationAdherence: 'good'
    },
    medications: [],
    comorbidities: {
      cardiovascularDisease: 'no',
      cardiovascularDetails: '',
      diabetes: 'no',
      diabetesControl: '',
      renalDisease: 'no',
      renalDetails: '',
      respiratoryDisease: 'no',
      respiratoryDetails: '',
      musculoskeletalDisease: 'no',
      musculoskeletalDetails: '',
      visualDeficit: 'no',
      hearingDeficit: 'no'
    },
    psychosocial: {
      depressionScreen: 'normal',
      gds15Score: 2,
      socialIsolation: 'none',
      hasCaregiver: 'no',
      caregiverDetails: '',
      advanceDirectives: 'no',
      advanceDirectiveDetails: ''
    },
    continenceSkin: {
      urinaryIncontinence: 'none',
      urinaryIncontinenceFrequency: 'none',
      faecalIncontinence: 'no',
      faecalIncontinenceFrequency: 'none',
      bradenScale: 23,
      pressureInjuryPresent: 'no',
      pressureInjuryStage: '',
      skinIntegrity: 'intact'
    }
  };
}

const flagIds = (data: AssessmentData) => detectAdditionalFlags(data).map((f) => f.id);

describe('Clinical Frailty Scale', () => {
  it.each(['1', '2', '3', '4', '5', '6', '7', '8', '9'] as const)(
    'returns the recorded score %s',
    (score) => {
      const data = createFitElderly();
      data.functionalAssessment.clinicalFrailtyScale = score;
      expect(calculateCFS(data).cfsScore).toBe(Number(score));
    }
  );

  it('does not change with age, falls, medicines, cognition or mood', () => {
    const data = createFitElderly();
    data.functionalAssessment.clinicalFrailtyScale = '3';
    data.demographics.dateOfBirth = '1930-01-01';
    data.mobilityFalls.fallHistory = 'yes';
    data.mobilityFalls.fallsLastYear = 4;
    data.polypharmacyReview.numberOfMedications = 12;
    data.cognitiveScreen.cognitiveStatus = 'severe-impairment';
    data.psychosocial.depressionScreen = 'severe';
    data.nutrition.appetite = 'poor';
    expect(calculateCFS(data).cfsScore).toBe(3);
    expect(flagIds(data)).toEqual(
      expect.arrayContaining(['FLAG-FALLS-001', 'FLAG-POLY-001', 'FLAG-PSYCH-001', 'FLAG-NUTR-005'])
    );
  });

  it('is null, not CFS 1, when it is not recorded', () => {
    const data = createFitElderly();
    data.functionalAssessment.clinicalFrailtyScale = '';
    const { cfsScore, firedRules } = calculateCFS(data);
    expect(cfsScore).toBeNull();
    expect(firedRules).toEqual([]);
    expect(cfsShortLabel(cfsScore)).toBe('Incomplete');
    expect(cfsScoreLabel(cfsScore)).toBe('Clinical Frailty Scale score not recorded');
    expect(cfsSeverityBand(cfsScore)).toBe('incomplete');
    expect(flagIds(data)).toEqual(['FLAG-INCOMPLETE-001']);
  });

  it('flags a score below the one that fits the daily activities', () => {
    const data = createFitElderly();
    const activities = data.functionalAssessment;
    activities.financesIADL = 'needs-assistance';
    activities.clinicalFrailtyScale = '4';
    expect(flagIds(data)).toContain('FLAG-CFS-001');
    activities.clinicalFrailtyScale = '5';
    expect(flagIds(data)).not.toContain('FLAG-CFS-001');
    activities.bathingADL = 'needs-assistance';
    expect(flagIds(data)).toContain('FLAG-CFS-001');
    activities.clinicalFrailtyScale = '6';
    expect(flagIds(data)).not.toContain('FLAG-CFS-001');
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for fit elderly patient', () => {
    const data = createFitElderly();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags high falls risk', () => {
    const data = createFitElderly();
    data.mobilityFalls.fallHistory = 'yes';
    data.mobilityFalls.fallsLastYear = 3;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-FALLS-001')).toBe(true);
  });

  it('flags delirium risk', () => {
    const data = createFitElderly();
    data.cognitiveScreen.deliriumRisk = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-DELIRIUM-001')).toBe(true);
  });

  it('flags polypharmacy', () => {
    const data = createFitElderly();
    data.polypharmacyReview.numberOfMedications = 8;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-POLY-001')).toBe(true);
  });

  it('flags malnutrition', () => {
    const data = createFitElderly();
    data.nutrition.mnaScore = 14;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-NUTR-001')).toBe(true);
  });

  it('flags severe frailty indicators', () => {
    const data = createFitElderly();
    data.cognitiveScreen.cognitiveStatus = 'severe-impairment';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-FRAILTY-001')).toBe(true);
  });

  it('flags pressure injury risk', () => {
    const data = createFitElderly();
    data.continenceSkin.bradenScale = 10;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-SKIN-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createFitElderly();
    data.mobilityFalls.fallHistory = 'yes';
    data.mobilityFalls.fallsLastYear = 2;
    data.continenceSkin.bradenScale = 11;
    data.psychosocial.advanceDirectives = 'yes';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});
