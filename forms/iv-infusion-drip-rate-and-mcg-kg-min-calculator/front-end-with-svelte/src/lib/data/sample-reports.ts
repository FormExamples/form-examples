import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'INF-2026-0001',
    patientIdentifier: 'INF-9301',
    patientName: 'Martin Bell',
    assessedDate: '2026-08-22',
    score: 5.63,
    riskBand: 'high-alert-double-check-required',
    flagCount: 1
  },
  {
    id: 'INF-2026-0002',
    patientIdentifier: 'INF-9302',
    patientName: 'Sarah Ford',
    assessedDate: '2026-08-22',
    score: 15.0,
    riskBand: 'standard-infusion-rate',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'INF-2026-0001',
    data: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'INF-9301'
      },
      infusion: {
        weightKg: 75,
        targetMcgKgMin: 0.1,
        drugAmountMg: 4,
        diluentVolumeMl: 50,
        isVasopressorOrHighAlert: 'yes'
      },
      note: {
        clinicalNotes: 'Noradrenaline single-strength 4 mg in 50 mL via central line.'
      }
    }
  },
  {
    id: 'INF-2026-0002',
    data: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'INF-9301'
      },
      infusion: {
        weightKg: 60,
        targetMcgKgMin: 5.0,
        drugAmountMg: 300,
        diluentVolumeMl: 250,
        isVasopressorOrHighAlert: 'no'
      },
      note: {
        clinicalNotes: 'Noradrenaline single-strength 4 mg in 50 mL via central line.'
      }
    }
  }
];
