import { describe, it, expect } from 'vitest';
import { calculateRisk } from './risk-grader';
import type { AssessmentData } from './types';

function emptyAssessment(): AssessmentData {
  return {
    patientInformation: {
      fullName: '',
      dateOfBirth: '',
      nhsNumber: '',
      address: '',
      telephone: '',
      email: '',
      gpName: '',
      gpPractice: ''
    },
    demographics: {
      age: null,
      sex: '',
      ethnicity: '',
      heightCm: null,
      weightKg: null,
      zipCode: ''
    },
    bloodPressure: {
      systolicBp: null,
      diastolicBp: null,
      onAntihypertensive: '',
      numberOfBpMedications: null,
      bpAtTarget: ''
    },
    cholesterolLipids: {
      totalCholesterol: null,
      hdlCholesterol: null,
      ldlCholesterol: null,
      triglycerides: null,
      nonHdlCholesterol: null,
      onStatin: '',
      statinName: ''
    },
    metabolicHealth: {
      hasDiabetes: '',
      diabetesType: '',
      hba1cValue: null,
      hba1cUnit: '',
      fastingGlucose: null,
      bmi: null,
      waistCircumferenceCm: null
    },
    renalFunction: { egfr: null, creatinine: null, urineAcr: null, ckdStage: '' },
    smokingHistory: {
      smokingStatus: '',
      cigarettesPerDay: null,
      yearsSmoked: null,
      yearsSinceQuit: null
    },
    medicalHistory: {
      hasKnownCvd: '',
      previousMi: '',
      previousStroke: '',
      heartFailure: '',
      atrialFibrillation: '',
      peripheralArterialDisease: '',
      familyCvdHistory: '',
      familyCvdDetails: ''
    },
    currentMedications: {
      onAntihypertensiveDetail: '',
      onStatinDetail: '',
      onAspirin: '',
      onAnticoagulant: '',
      onDiabetesMedication: '',
      otherMedications: ''
    },
    reviewCalculate: { modelType: '', clinicianName: '', reviewDate: '', clinicalNotes: '' }
  };
}

/** The worked example published with the preventr R package. */
function publishedExample(): AssessmentData {
  const data = emptyAssessment();
  data.demographics.age = 50;
  data.demographics.sex = 'female';
  data.bloodPressure.systolicBp = 160;
  data.bloodPressure.onAntihypertensive = 'yes';
  data.cholesterolLipids.totalCholesterol = 200;
  data.cholesterolLipids.hdlCholesterol = 45;
  data.cholesterolLipids.onStatin = 'no';
  data.metabolicHealth.hasDiabetes = 'yes';
  data.metabolicHealth.bmi = 35;
  data.smokingHistory.smokingStatus = 'never';
  data.renalFunction.egfr = 90;
  return data;
}

function flagIds(data: AssessmentData): string[] {
  return calculateRisk(data).additionalFlags.map((f) => f.id);
}

describe('calculateRisk', () => {
  it('gives the published example for all three outcomes at 10 and 30 years', () => {
    const result = calculateRisk(publishedExample());
    expect(result.tenYearRiskPercent).toBe(14.7);
    expect(result.tenYearAscvdPercent).toBe(9.2);
    expect(result.tenYearHeartFailurePercent).toBe(8.1);
    expect(result.thirtyYearRiskPercent).toBe(53);
    expect(result.thirtyYearAscvdPercent).toBe(35.4);
    expect(result.thirtyYearHeartFailurePercent).toBe(39);
    expect(result.riskCategory).toBe('intermediate');
    expect(result.provisional).toBe(false);
  });

  it('withholds the result of a blank assessment and names all ten inputs', () => {
    const result = calculateRisk(emptyAssessment());
    expect(result.riskCategory).toBe('');
    expect(result.tenYearRiskPercent).toBeNull();
    expect(result.thirtyYearRiskPercent).toBeNull();
    expect(result.missingItems).toHaveLength(10);
    expect(result.firedRules).toHaveLength(0);
    expect(result.additionalFlags.map((f) => f.id)).toEqual(['FLAG-INCOMPLETE-001']);
  });

  it('does not replace an unanswered input with a normal value', () => {
    const data = publishedExample();
    data.metabolicHealth.hasDiabetes = '';
    const result = calculateRisk(data);
    expect(result.tenYearRiskPercent).toBeNull();
    expect(result.missingItems).toEqual(['diabetes']);
  });

  it('shows a raised category as provisional when the answers already reach it', () => {
    const data = publishedExample();
    data.demographics.age = 70;
    data.smokingHistory.smokingStatus = 'current';
    data.renalFunction.egfr = null;
    const result = calculateRisk(data);
    expect(result.riskCategory).toBe('high');
    expect(result.provisional).toBe(true);
    expect(result.tenYearRiskPercent).toBeNull();
  });

  it('gives total CVD and ASCVD without BMI, but not heart failure', () => {
    const data = publishedExample();
    data.metabolicHealth.bmi = null;
    const result = calculateRisk(data);
    expect(result.tenYearRiskPercent).toBe(14.7);
    expect(result.tenYearHeartFailurePercent).toBeNull();
    expect(flagIds(data)).toContain('FLAG-INCOMPLETE-002');
  });

  it('gives no 30-year risk above age 59', () => {
    const data = publishedExample();
    data.demographics.age = 60;
    const result = calculateRisk(data);
    expect(result.tenYearRiskPercent).not.toBeNull();
    expect(result.thirtyYearRiskPercent).toBeNull();
  });

  it('gives no result where the equations do not apply', () => {
    const knownCvd = publishedExample();
    knownCvd.medicalHistory.hasKnownCvd = 'yes';
    const tooOld = publishedExample();
    tooOld.demographics.age = 80;
    const pressureTooHigh = publishedExample();
    pressureTooHigh.bloodPressure.systolicBp = 201;
    for (const data of [knownCvd, tooOld, pressureTooHigh]) {
      const result = calculateRisk(data);
      expect(result.riskCategory).toBe('');
      expect(result.tenYearRiskPercent).toBeNull();
      expect(flagIds(data)).toContain('FLAG-RANGE-001');
      expect(flagIds(data)).not.toContain('FLAG-MED-001');
    }
  });

  it('says that the full model is not calculated', () => {
    const data = publishedExample();
    data.reviewCalculate.modelType = 'full';
    expect(flagIds(data)).toContain('FLAG-MODEL-001');
  });
});
