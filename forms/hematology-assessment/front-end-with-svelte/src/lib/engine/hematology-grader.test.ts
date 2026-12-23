import { describe, it, expect } from 'vitest';
import { calculateAbnormality, gradeAssessment } from './hematology-grader';
import type { AssessmentData } from './types';
import { abnormalityResultLabel } from './utils';

/** A blank assessment, built locally to avoid importing the `$app`-dependent store. */
function emptyData(): AssessmentData {
  return {
    patientInformation: {
      patientName: '',
      dateOfBirth: '',
      medicalRecordNumber: '',
      referringPhysician: '',
      clinicalIndication: '',
      specimenDate: '',
      specimenType: ''
    },
    bloodCountAnalysis: {
      hemoglobin: null,
      hematocrit: null,
      redBloodCellCount: null,
      whiteBloodCellCount: null,
      plateletCount: null,
      meanCorpuscularVolume: null,
      meanCorpuscularHemoglobin: null,
      redCellDistributionWidth: null
    },
    coagulationStudies: {
      prothrombinTime: null,
      inr: null,
      activatedPartialThromboplastinTime: null,
      fibrinogen: null,
      dDimer: null,
      bleedingTime: null
    },
    peripheralBloodFilm: {
      redCellMorphology: '',
      whiteBloodCellDifferential: '',
      plateletMorphology: '',
      abnormalCellMorphology: '',
      filmQuality: null,
      filmComments: ''
    },
    ironStudies: {
      serumIron: null,
      totalIronBindingCapacity: null,
      transferrinSaturation: null,
      serumFerritin: null,
      reticulocyteCount: null
    },
    hemoglobinopathyScreening: {
      hemoglobinElectrophoresis: '',
      sickleCellScreen: '',
      thalassemiaScreen: '',
      hplcResults: '',
      geneticTestingNotes: ''
    },
    boneMarrowAssessment: {
      aspirateFindings: '',
      biopsyFindings: '',
      cellularity: null,
      cytogeneticsResults: '',
      flowCytometryResults: '',
      boneMarrowComments: ''
    },
    transfusionHistory: {
      previousTransfusions: '',
      transfusionReactions: '',
      bloodGroupType: '',
      antibodyScreen: '',
      crossmatchResults: ''
    },
    treatmentMedications: {
      currentMedications: '',
      chemotherapyRegimen: '',
      anticoagulantTherapy: '',
      ironTherapy: '',
      treatmentResponse: '',
      adverseEffects: ''
    },
    clinicalReview: {
      clinicalSummary: '',
      diagnosis: '',
      followUpPlan: '',
      urgencyLevel: null,
      reviewerName: '',
      reviewDate: '',
      additionalNotes: ''
    }
  };
}

function withBloodCount(overrides: Partial<AssessmentData['bloodCountAnalysis']>): AssessmentData {
  const d = emptyData();
  d.bloodCountAnalysis = { ...d.bloodCountAnalysis, ...overrides };
  return d;
}

/** A panel with every scored result inside its reference range. */
function normalPanel(): AssessmentData {
  const d = withBloodCount({
    hemoglobin: 14.5,
    hematocrit: 44,
    redBloodCellCount: 5,
    whiteBloodCellCount: 6.5,
    plateletCount: 250,
    meanCorpuscularVolume: 90,
    meanCorpuscularHemoglobin: 30,
    redCellDistributionWidth: 13
  });
  d.coagulationStudies = {
    prothrombinTime: 12,
    inr: 1,
    activatedPartialThromboplastinTime: 30,
    fibrinogen: 300,
    dDimer: 0.2,
    bleedingTime: null
  };
  d.ironStudies = {
    serumIron: 100,
    totalIronBindingCapacity: 300,
    transferrinSaturation: 30,
    serumFerritin: 100,
    reticulocyteCount: 1
  };
  return d;
}

const flagIds = (d: AssessmentData) => gradeAssessment(d).additionalFlags.map((f) => f.id);

describe('calculateAbnormality', () => {
  it('is normal when every entered result is in range', () => {
    expect(calculateAbnormality(normalPanel())).toMatchObject({
      abnormalityLevel: 'normal',
      provisional: false,
      abnormalityScore: 0,
      worstResult: '',
      missingItems: []
    });
  });

  it('is critical for hemoglobin 5 g/dL among normal results', () => {
    const d = normalPanel();
    d.bloodCountAnalysis.hemoglobin = 5;
    expect(calculateAbnormality(d)).toMatchObject({
      abnormalityLevel: 'critical',
      abnormalityScore: 100,
      worstResult: 'Hemoglobin'
    });
    expect(flagIds(d)).toContain('FLAG-CBC-004');
  });

  it.each([
    ['plateletCount', 19, 'FLAG-CBC-005'],
    ['whiteBloodCellCount', 31, 'FLAG-CBC-006'],
    ['whiteBloodCellCount', 0.9, 'FLAG-CBC-002']
  ] as const)('is critical for %s %d and flags it', (field, value, flag) => {
    const d = normalPanel();
    d.bloodCountAnalysis[field] = value;
    expect(calculateAbnormality(d).abnormalityLevel).toBe('critical');
    expect(flagIds(d)).toContain(flag);
  });

  // Hemoglobin below 12 deviates by (12 - value) / 6.
  it.each([
    [11.4, 10, 'mildAbnormality'],
    [10.5, 25, 'moderateAbnormality'],
    [8, 67, 'severeAbnormality'],
    [7, 83, 'severeAbnormality'],
    [6.9, 85, 'critical']
  ] as const)('hemoglobin %d scores %i, %s', (hemoglobin, score, level) => {
    const d = normalPanel();
    d.bloodCountAnalysis.hemoglobin = hemoglobin;
    const result = calculateAbnormality(d);
    expect(result.abnormalityScore).toBe(score);
    expect(result.abnormalityLevel).toBe(level);
  });

  it('is not normal when a result is only just out of range', () => {
    const d = normalPanel();
    d.bloodCountAnalysis.hemoglobin = 11.99;
    expect(calculateAbnormality(d).abnormalityLevel).toBe('mildAbnormality');
  });

  it('withholds normal until hemoglobin, white cells and platelets are entered', () => {
    const d = withBloodCount({ hemoglobin: 14, hematocrit: 44, meanCorpuscularVolume: 90 });
    const result = calculateAbnormality(d);
    expect(result).toMatchObject({
      abnormalityLevel: 'draft',
      abnormalityScore: null,
      missingItems: ['white cell count', 'platelet count']
    });
    expect(abnormalityResultLabel(result.abnormalityLevel, result.provisional)).toBe('Incomplete');
    expect(flagIds(d)).toEqual(['FLAG-INCOMPLETE-001']);
  });

  it('shows a higher level as provisional while a core result is missing', () => {
    const result = calculateAbnormality(withBloodCount({ hemoglobin: 10.5 }));
    expect(result.provisional).toBe(true);
    expect(abnormalityResultLabel(result.abnormalityLevel, result.provisional)).toBe(
      'At least Moderate Abnormality'
    );
  });

  it('grades one critical result when nothing else is entered', () => {
    const d = withBloodCount({ hemoglobin: 5 });
    const result = calculateAbnormality(d);
    expect(result.abnormalityLevel).toBe('critical');
    expect(result.provisional).toBe(false);
    expect(result.firedRules.map((r) => r.id)).toEqual(['HEM-001']);
  });

  it('does not call coagulation in range when fibrinogen is low', () => {
    const d = normalPanel();
    d.coagulationStudies.fibrinogen = 90;
    const ids = calculateAbnormality(d).firedRules.map((r) => r.id);
    expect(ids).toContain('HEM-005');
    expect(ids).not.toContain('HEM-017');
  });
});

describe('gradeAssessment', () => {
  it('returns a full grading result with flags and timestamp', () => {
    const d = withBloodCount({
      hemoglobin: 8,
      whiteBloodCellCount: 3,
      plateletCount: 90,
      meanCorpuscularVolume: 76,
      hematocrit: 27
    });
    const r = gradeAssessment(d);
    expect(r).toHaveProperty('abnormalityLevel');
    expect(r).toHaveProperty('abnormalityScore');
    expect(Array.isArray(r.firedRules)).toBe(true);
    expect(Array.isArray(r.additionalFlags)).toBe(true);
    expect(typeof r.timestamp).toBe('string');
  });

  it('raises a pancytopenia flag when all three cell lines are depressed', () => {
    const d = withBloodCount({
      hemoglobin: 8,
      whiteBloodCellCount: 2,
      plateletCount: 90,
      meanCorpuscularVolume: 88
    });
    const r = gradeAssessment(d);
    expect(r.additionalFlags.some((f) => f.id === 'FLAG-CBC-001')).toBe(true);
  });
});
