import { describe, it, expect } from 'vitest';
import { gradeAssessment, gradeGAF } from './gaf-grader';
import { detectAdditionalFlags } from './flagged-issues';
import { gafRules } from './gaf-rules';
import { gafScoreLabel } from './utils';
import type { AssessmentData } from './types';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'John',
      familyName: 'Doe',
      dateOfBirth: '1985-01-01',
      sex: 'male',
      emergencyContactName: 'Jane Doe',
      emergencyContactPhone: '07700900000',
      legalStatus: 'voluntary'
    },
    presentingComplaint: {
      chiefComplaint: '',
      onsetDate: '',
      duration: '',
      severity: '',
      precipitatingFactors: ''
    },
    psychiatricHistory: {
      previousDiagnoses: '',
      previousHospitalizations: 'no',
      hospitalizationDetails: '',
      previousSuicideAttempts: 'no',
      suicideAttemptDetails: '',
      selfHarmHistory: 'no',
      selfHarmDetails: ''
    },
    mentalStatusExam: {
      appearance: '',
      behaviour: '',
      speech: '',
      mood: 'euthymic',
      affect: 'congruent',
      thoughtProcess: 'linear',
      thoughtContent: '',
      perceptualDisturbances: 'no',
      perceptualDetails: '',
      cognitionIntact: 'yes',
      cognitionDetails: '',
      insight: 'full',
      judgement: 'intact'
    },
    riskAssessment: {
      suicidalIdeation: 'no',
      suicidalPlan: 'no',
      suicidalIntent: 'no',
      suicidalMeans: 'no',
      protectiveFactors: '',
      selfHarmCurrent: 'no',
      violenceRisk: 'none',
      safeguardingConcerns: 'no',
      safeguardingDetails: ''
    },
    moodAndAnxiety: {
      phq9Score: null,
      gad7Score: null,
      maniaScreen: 'no',
      maniaDetails: '',
      psychoticSymptoms: 'no',
      psychoticDetails: ''
    },
    substanceUse: {
      alcoholAuditScore: null,
      alcoholFrequency: 'none',
      drugUse: 'no',
      drugDetails: '',
      tobaccoUse: 'no',
      tobaccoDetails: '',
      gamblingProblem: 'no',
      withdrawalRisk: 'no',
      withdrawalDetails: ''
    },
    currentMedications: {
      medications: [],
      sideEffects: '',
      compliance: '',
      complianceDetails: ''
    },
    medicalHistory: {
      neurologicalConditions: 'no',
      neurologicalDetails: '',
      endocrineConditions: 'no',
      endocrineDetails: '',
      chronicPain: 'no',
      chronicPainDetails: '',
      pregnancy: 'no',
      pregnancyDetails: ''
    },
    socialHistory: {
      housing: 'stable',
      housingDetails: '',
      employment: 'employed',
      employmentDetails: '',
      relationships: '',
      legalIssues: 'no',
      legalDetails: '',
      financialDifficulties: 'no',
      supportNetwork: ''
    },
    capacityAndConsent: {
      decisionMakingCapacity: 'has-capacity',
      capacityDetails: '',
      advanceDirectives: 'no',
      advanceDirectiveDetails: '',
      powerOfAttorney: 'no',
      powerOfAttorneyDetails: '',
      treatmentPreferences: ''
    },
    globalFunctioning: { gafScore: 85, gafRationale: '' }
  };
}

describe('GAF recording', () => {
  it('reports the rating the clinician entered', () => {
    const result = gradeGAF(createHealthyPatient());
    expect(result.gafScore).toBe(85);
    expect(result.gafBand).toBe('81-90');
    expect(result.firedRules).toHaveLength(0);
  });

  it('never computes a score from the findings', () => {
    const data = createHealthyPatient();
    data.riskAssessment.suicidalIdeation = 'yes';
    data.presentingComplaint.severity = 'severe';
    data.globalFunctioning.gafScore = 45;
    const result = gradeGAF(data);
    expect(result.gafScore).toBe(45);
    expect(result.firedRules.map((r) => r.id)).toEqual(['PC-003', 'RA-001']);
  });

  it.each([
    [1, '1-10'],
    [10, '1-10'],
    [11, '11-20'],
    [50, '41-50'],
    [51, '51-60'],
    [91, '91-100'],
    [100, '91-100']
  ])('puts a rating of %i in the published band %s', (score, band) => {
    const data = createHealthyPatient();
    data.globalFunctioning.gafScore = score;
    expect(gradeGAF(data).gafBand).toBe(band);
  });

  it.each([null, 0, 101, 45.5])('gives no score or band for a rating of %s', (score) => {
    const data = createHealthyPatient();
    data.globalFunctioning.gafScore = score;
    const result = gradeAssessment(data);
    expect(result.gafScore).toBeNull();
    expect(result.gafBand).toBe('');
    expect(result.additionalFlags.map((f) => f.id)).toEqual(['FLAG-GAF-001']);
    expect(gafScoreLabel(result.gafScore)).toMatch(/^Incomplete/);
  });

  it('asks for review when the rating does not fit suicidal ideation', () => {
    const data = createHealthyPatient();
    data.riskAssessment.suicidalIdeation = 'yes';
    data.globalFunctioning.gafScore = 51;
    expect(detectAdditionalFlags(data).map((f) => f.id)).toContain('FLAG-GAF-002');
    data.globalFunctioning.gafScore = 50;
    expect(detectAdditionalFlags(data).map((f) => f.id)).not.toContain('FLAG-GAF-002');
  });

  it('detects all rule IDs are unique', () => {
    const ids = gafRules.map((r) => r.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for healthy patient', () => {
    const data = createHealthyPatient();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags active suicidal ideation', () => {
    const data = createHealthyPatient();
    data.riskAssessment.suicidalIdeation = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-SUICIDE-001')).toBe(true);
  });

  it('flags psychotic symptoms', () => {
    const data = createHealthyPatient();
    data.moodAndAnxiety.psychoticSymptoms = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-PSYCHOSIS-001')).toBe(true);
  });

  it('flags involuntary status', () => {
    const data = createHealthyPatient();
    data.demographics.legalStatus = 'involuntary';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-LEGAL-001')).toBe(true);
  });

  it('flags substance withdrawal risk', () => {
    const data = createHealthyPatient();
    data.substanceUse.withdrawalRisk = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-WITHDRAWAL-001')).toBe(true);
  });

  it('flags violence risk', () => {
    const data = createHealthyPatient();
    data.riskAssessment.violenceRisk = 'high';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-VIOLENCE-001')).toBe(true);
  });

  it('flags medication non-compliance', () => {
    const data = createHealthyPatient();
    data.currentMedications.compliance = 'no';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-MED-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.riskAssessment.suicidalIdeation = 'yes';
    data.currentMedications.compliance = 'no';
    data.socialHistory.housing = 'homeless';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});
