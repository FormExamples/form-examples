import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'DUK-2026-0001',
    patientIdentifier: 'INF-4401',
    patientName: 'Claire Stone',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'not-meeting-criteria',
    flagCount: 0
  },
  {
    id: 'DUK-2026-0002',
    patientIdentifier: 'INF-4402',
    patientName: 'Robert King',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'possible-endocarditis',
    flagCount: 1
  },
  {
    id: 'DUK-2026-0003',
    patientIdentifier: 'INF-4403',
    patientName: 'Edward Price',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'definite-endocarditis',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'DUK-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: 'no',
        majorMicrobiology: 'no',
        majorImagingOrSurgical: 'no',
        minorPredisposition: 'no',
        minorFever: 'no',
        minorVascular: 'no',
        minorImmunologic: 'no',
        minorMicrobiology: 'no',
        minorImaging: 'no',
        minorPhysicalExam: 'no'
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  },
  {
    id: 'DUK-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: 'no',
        majorMicrobiology: 'yes',
        majorImagingOrSurgical: 'no',
        minorPredisposition: 'yes',
        minorFever: 'no',
        minorVascular: 'no',
        minorImmunologic: 'no',
        minorMicrobiology: 'no',
        minorImaging: 'no',
        minorPhysicalExam: 'no'
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  },
  {
    id: 'DUK-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr T. Sato',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'infectious-diseases'
      },
      identification: {
        patientIdentifier: 'INF-4401'
      },
      criteria: {
        pathologicCriteria: 'yes',
        majorMicrobiology: 'yes',
        majorImagingOrSurgical: 'yes',
        minorPredisposition: 'yes',
        minorFever: 'yes',
        minorVascular: 'yes',
        minorImmunologic: 'yes',
        minorMicrobiology: 'yes',
        minorImaging: 'no',
        minorPhysicalExam: 'no'
      },
      note: {
        clinicalNotes: 'Negative blood cultures and normal TTE.'
      }
    }
  }
];
