import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PDD-2026-0001',
    patientIdentifier: 'PED-9201',
    patientName: 'Oliver Ward',
    assessedDate: '2026-08-22',
    score: 4.5,
    riskBand: 'weight-based-dose-ready',
    flagCount: 0
  },
  {
    id: 'PDD-2026-0002',
    patientIdentifier: 'PED-9202',
    patientName: 'Isla Ford',
    assessedDate: '2026-08-22',
    score: 10.0,
    riskBand: 'capped-at-adult-maximum',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PDD-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: 15,
        mgPerKgPerDay: 45,
        dosesPerDay: 3,
        adultMaxSingleDoseMg: 500,
        suspensionMgPer5Ml: 250
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  },
  {
    id: 'PDD-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'paediatrics'
      },
      identification: {
        patientIdentifier: 'PED-9201'
      },
      dose: {
        weightKg: 55,
        mgPerKgPerDay: 45,
        dosesPerDay: 3,
        adultMaxSingleDoseMg: 500,
        suspensionMgPer5Ml: 250
      },
      note: {
        clinicalNotes: 'Amoxicillin 250 mg/5 mL oral suspension.'
      }
    }
  }
];
