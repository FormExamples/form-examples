import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'F3F-2026-0001',
    patientIdentifier: 'FML-6301',
    patientName: 'Maria Lopez',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'certified-family-fmla-leave',
    flagCount: 1
  },
  {
    id: 'F3F-2026-0002',
    patientIdentifier: 'FML-6302',
    patientName: 'Kevin Brooks',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'clarification-or-partial-criteria',
    flagCount: 1
  },
  {
    id: 'F3F-2026-0003',
    patientIdentifier: 'FML-6303',
    patientName: 'Diane Lee',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'does-not-meet-fmla-criteria',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'F3F-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'yes',
        seriousHealthCondition: 'yes',
        careNeededFromEmployee: 'yes',
        leaveSchedule: 'continuous'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  },
  {
    id: 'F3F-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'yes',
        seriousHealthCondition: 'yes',
        careNeededFromEmployee: 'yes',
        leaveSchedule: 'intermittent-or-reduced'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  },
  {
    id: 'F3F-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Miller, MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FML-6301'
      },
      fmla: {
        qualifyingFamilyRelationship: 'yes',
        seriousHealthCondition: 'yes',
        careNeededFromEmployee: 'no',
        leaveSchedule: 'none-needed'
      },
      note: {
        clinicalNotes: 'Post-surgical inpatient recovery requiring 4 weeks family assistance.'
      }
    }
  }
];
