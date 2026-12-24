import { describe, it, expect } from 'vitest';
import { calculateECOG } from './ecog-grader';
import { detectAdditionalFlags } from './flagged-issues';
import type { AssessmentData } from './types';
import { ecogShortLabel } from './utils';

function createHealthyPatient(): AssessmentData {
  return {
    demographics: {
      givenName: 'Jane',
      familyName: 'Doe',
      dateOfBirth: '1965-06-15',
      sex: 'female',
      weight: 65,
      height: 165,
      bmi: 23.9,
      ecogPerformanceStatus: '0'
    },
    cancerDiagnosis: {
      cancerType: 'breast',
      cancerTypeOther: '',
      primarySite: 'Left breast',
      histology: 'invasive-ductal-carcinoma',
      histologyOther: '',
      stageT: '1',
      stageN: '0',
      stageM: '0',
      overallStage: 'I',
      grade: '2',
      dateOfDiagnosis: '2025-01-15'
    },
    treatmentHistory: {
      previousSurgery: 'yes',
      surgeryDetails: 'Lumpectomy',
      previousChemotherapy: 'no',
      chemotherapyRegimens: '',
      previousRadiation: 'no',
      radiationDetails: '',
      previousImmunotherapy: 'no',
      immunotherapyDetails: '',
      previousTargetedTherapy: 'no',
      targetedTherapyDetails: '',
      clinicalTrialParticipation: 'no',
      clinicalTrialDetails: ''
    },
    currentTreatment: {
      activeRegimen: 'Tamoxifen',
      cycleNumber: null,
      lastTreatmentDate: '2025-12-01',
      responseAssessment: 'complete-response'
    },
    symptomAssessment: {
      painNRS: 0,
      fatigue: 'none',
      nausea: 'none',
      appetite: 'normal',
      weightChange: 'stable',
      esasScore: null
    },
    sideEffects: {
      neuropathy: '0',
      neuropathyDetails: '',
      mucositis: '0',
      skinReactions: '0',
      skinReactionDetails: '',
      myelosuppression: 'no',
      neutropenia: 'no',
      thrombocytopenia: 'no',
      anaemia: 'no',
      organToxicityGrade: '0',
      organToxicityDetails: ''
    },
    laboratoryResults: {
      wbc: 6.5,
      haemoglobin: 130,
      platelets: 250,
      neutrophils: 4.0,
      creatinine: 70,
      alt: 25,
      ast: 22,
      bilirubin: 12,
      albumin: 40,
      calcium: 2.3,
      ldh: 200,
      tumourMarker: '',
      tumourMarkerValue: '',
      inr: 1.0
    },
    currentMedications: {
      chemotherapyAgents: [],
      antiemetics: [],
      painMedications: [],
      growthFactors: [],
      supportiveCare: []
    },
    psychosocial: {
      distressThermometer: 2,
      anxiety: 'none',
      depression: 'none',
      copingAbility: 'coping-well',
      supportSystem: 'strong',
      advanceCarePlanning: 'no',
      advanceCareDetails: ''
    },
    functionalNutritional: {
      ecogDetailed: '0',
      karnofskyScore: 100,
      nutritionalStatus: 'well-nourished',
      weightTrajectory: 'stable',
      dietaryIntake: 'normal',
      nutritionalSupportRequired: 'no'
    }
  };
}

describe('ECOG grade', () => {
  it.each(['0', '1', '2', '3', '4'] as const)('returns the recorded grade %s', (grade) => {
    const data = createHealthyPatient();
    data.demographics.ecogPerformanceStatus = grade;
    data.functionalNutritional.ecogDetailed = grade;
    expect(calculateECOG(data).ecogGrade).toBe(Number(grade));
  });

  it('does not change with stage, symptoms, toxicity or laboratory results', () => {
    const data = createHealthyPatient();
    data.cancerDiagnosis.overallStage = 'IV';
    data.cancerDiagnosis.stageM = '1';
    data.symptomAssessment.painNRS = 9;
    data.symptomAssessment.weightChange = 'losing-more-10';
    data.sideEffects.organToxicityGrade = '4';
    data.laboratoryResults.haemoglobin = 70;
    data.functionalNutritional.nutritionalStatus = 'malnourished';
    const { ecogGrade, firedRules } = calculateECOG(data);
    expect(ecogGrade).toBe(0);
    expect(firedRules).toHaveLength(2);
    const ids = detectAdditionalFlags(data).map((f) => f.id);
    expect(ids).toEqual(
      expect.arrayContaining(['FLAG-STAGE-001', 'FLAG-PAIN-001', 'FLAG-ANAEMIA-001'])
    );
  });

  it('is null, not 0, when no ECOG question is answered', () => {
    const data = createHealthyPatient();
    data.demographics.ecogPerformanceStatus = '';
    data.functionalNutritional.ecogDetailed = '';
    const { ecogGrade, firedRules } = calculateECOG(data);
    expect(ecogGrade).toBeNull();
    expect(firedRules).toEqual([]);
    expect(ecogShortLabel(ecogGrade)).toBe('Incomplete');
    expect(detectAdditionalFlags(data).map((f) => f.id)).toContain('FLAG-INCOMPLETE-001');
  });

  it('uses the higher of two different grades and flags them', () => {
    const data = createHealthyPatient();
    data.demographics.ecogPerformanceStatus = '1';
    data.functionalNutritional.ecogDetailed = '2';
    expect(calculateECOG(data).ecogGrade).toBe(2);
    expect(detectAdditionalFlags(data).map((f) => f.id)).toContain('FLAG-ECOG-002');
  });

  it('flags a Karnofsky score two or more grades away', () => {
    const data = createHealthyPatient();
    data.functionalNutritional.karnofskyScore = 70;
    expect(detectAdditionalFlags(data)).toEqual([]);
    data.functionalNutritional.karnofskyScore = 50;
    expect(detectAdditionalFlags(data).map((f) => f.id)).toEqual(['FLAG-ECOG-003']);
  });
});

describe('Additional Flags Detection', () => {
  it('returns no flags for healthy patient', () => {
    const data = createHealthyPatient();
    const flags = detectAdditionalFlags(data);
    expect(flags).toHaveLength(0);
  });

  it('flags neutropenic fever risk', () => {
    const data = createHealthyPatient();
    data.sideEffects.neutropenia = 'yes';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-NEUTRO-001')).toBe(true);
  });

  it('flags severe pain', () => {
    const data = createHealthyPatient();
    data.symptomAssessment.painNRS = 8;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-PAIN-001')).toBe(true);
  });

  it('flags ECOG 3-4', () => {
    const data = createHealthyPatient();
    data.demographics.ecogPerformanceStatus = '3';
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-ECOG-001')).toBe(true);
  });

  it('flags hypercalcaemia', () => {
    const data = createHealthyPatient();
    data.laboratoryResults.calcium = 3.2;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-CALCIUM-001')).toBe(true);
  });

  it('flags high distress', () => {
    const data = createHealthyPatient();
    data.psychosocial.distressThermometer = 9;
    const flags = detectAdditionalFlags(data);
    expect(flags.some((f) => f.id === 'FLAG-DISTRESS-001')).toBe(true);
  });

  it('sorts flags by priority (high first)', () => {
    const data = createHealthyPatient();
    data.sideEffects.neutropenia = 'yes';
    data.psychosocial.distressThermometer = 9;
    data.psychosocial.advanceCarePlanning = 'yes';
    const flags = detectAdditionalFlags(data);
    const priorities = flags.map((f) => f.priority);
    const sortedPriorities = [...priorities].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return order[a] - order[b];
    });
    expect(priorities).toEqual(sortedPriorities);
  });
});
