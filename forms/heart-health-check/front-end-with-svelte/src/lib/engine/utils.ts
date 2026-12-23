import type { AssessmentData } from './types';

/** Badge colours for the input status. */
export function inputStatusColor(status: string): string {
  switch (status) {
    case 'not-eligible':
      return 'bg-error text-error-content border-error';
    case 'complete':
      return 'bg-base-300 text-base-content border-base-300';
    default:
      return 'bg-warning text-warning-content border-warning';
  }
}

export function calculateBMI(heightCm: number | null, weightKg: number | null): number | null {
  if (heightCm == null || weightKg == null || heightCm <= 0) return null;
  const heightM = heightCm / 100;
  return Math.round((weightKg / (heightM * heightM)) * 10) / 10;
}

export function calculateTcHdlRatio(tc: number | null, hdl: number | null): number | null {
  if (tc == null || hdl == null || hdl <= 0) return null;
  return Math.round((tc / hdl) * 10) / 10;
}

export function isSmoker(status: string): boolean {
  return status === 'lightSmoker' || status === 'moderateSmoker' || status === 'heavySmoker';
}

export function createDefaultAssessmentData(): AssessmentData {
  return {
    patientInformation: {
      fullName: '',
      dateOfBirth: '',
      nhsNumber: '',
      address: '',
      postcode: '',
      telephone: '',
      email: '',
      gpName: '',
      gpPractice: ''
    },
    demographicsEthnicity: {
      age: null,
      sex: '',
      ethnicity: '',
      townsendDeprivation: null
    },
    bloodPressure: {
      systolicBP: null,
      systolicBPSD: null,
      diastolicBP: null,
      onBPTreatment: '',
      numberOfBPMedications: null
    },
    cholesterol: {
      totalCholesterol: null,
      hdlCholesterol: null,
      totalHDLRatio: null,
      onStatin: ''
    },
    medicalConditions: {
      hasDiabetes: '',
      hasAtrialFibrillation: '',
      hasRheumatoidArthritis: '',
      hasChronicKidneyDisease: '',
      hasMigraine: '',
      hasSevereMentalIllness: '',
      hasErectileDysfunction: '',
      onAtypicalAntipsychotic: '',
      onCorticosteroids: ''
    },
    familyHistory: {
      familyCVDUnder60: '',
      familyCVDRelationship: '',
      familyDiabetesHistory: ''
    },
    smokingAlcohol: {
      smokingStatus: '',
      cigarettesPerDay: null,
      yearsSinceQuit: null,
      alcoholUnitsPerWeek: null,
      alcoholFrequency: ''
    },
    physicalActivityDiet: {
      physicalActivityMinutesPerWeek: null,
      activityIntensity: '',
      fruitVegPortionsPerDay: null,
      dietQuality: '',
      saltIntake: ''
    },
    bodyMeasurements: {
      heightCm: null,
      weightKg: null,
      bmi: null,
      waistCircumferenceCm: null
    },
    reviewCalculate: {
      clinicianName: '',
      reviewDate: '',
      clinicalNotes: '',
      auditScore: null
    }
  };
}
