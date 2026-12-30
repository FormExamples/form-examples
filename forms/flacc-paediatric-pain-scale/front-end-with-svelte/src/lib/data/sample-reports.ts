import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FLC-2026-0001',
    patientIdentifier: 'PED-1301',
    patientName: 'Lily Green',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'relaxed-comfortable',
    flagCount: 0
  },
  {
    id: 'FLC-2026-0002',
    patientIdentifier: 'PED-1302',
    patientName: 'Oliver West',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'moderate-pain',
    flagCount: 0
  },
  {
    id: 'FLC-2026-0003',
    patientIdentifier: 'PED-1303',
    patientName: 'Ava Brooks',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'severe-discomfort',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FLC-2026-0001',
    data: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '0',
        legs: '0',
        activity: '0',
        cry: '0',
        consolability: '0'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  },
  {
    id: 'FLC-2026-0002',
    data: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '1',
        legs: '0',
        activity: '0',
        cry: '1',
        consolability: '0'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  },
  {
    id: 'FLC-2026-0003',
    data: {
      context: {
        clinicianName: 'Nurse T. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'paediatric-ward'
      },
      identification: {
        patientIdentifier: 'PED-1301'
      },
      flacc: {
        face: '1',
        legs: '1',
        activity: '1',
        cry: '1',
        consolability: '1'
      },
      note: {
        clinicalNotes: 'Child resting peacefully.'
      }
    }
  }
];
