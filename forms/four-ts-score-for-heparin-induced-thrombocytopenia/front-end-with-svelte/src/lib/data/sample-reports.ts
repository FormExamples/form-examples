import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: '4TS-2026-0001',
    patientIdentifier: 'HAE-1001',
    patientName: 'Philip Carter',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-probability',
    flagCount: 0
  },
  {
    id: '4TS-2026-0002',
    patientIdentifier: 'HAE-1002',
    patientName: 'Diane Foster',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'intermediate-probability',
    flagCount: 1
  },
  {
    id: '4TS-2026-0003',
    patientIdentifier: 'HAE-1003',
    patientName: 'Graham Ellis',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'high-probability',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: '4TS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: 'drop-under-30-or-nadir-under-10',
        timing: 'within-4d-no-recent-exposure',
        thrombosis: 'none',
        otherCauses: 'definite'
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  },
  {
    id: '4TS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: 'drop-30-to-50-or-nadir-10-19',
        timing: 'consistent-unclear-or-after-10d',
        thrombosis: 'progressive-recurrent-or-suspected',
        otherCauses: 'possible'
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  },
  {
    id: '4TS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'HAE-1001'
      },
      fourTs: {
        thrombocytopenia: 'drop-over-50-nadir-20',
        timing: 'days-5-to-10-or-prior-30d',
        thrombosis: 'new-thrombosis-or-skin-necrosis',
        otherCauses: 'none-apparent'
      },
      note: {
        clinicalNotes: 'Sepsis-related thrombocytopenia on day 2 of admission.'
      }
    }
  }
];
