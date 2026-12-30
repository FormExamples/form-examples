import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ANC-2026-0001',
    patientIdentifier: 'ANC-1301',
    patientName: 'Sarah Bell',
    assessedDate: '2026-08-22',
    score: 3.6,
    riskBand: 'normal-anc',
    flagCount: 0
  },
  {
    id: 'ANC-2026-0002',
    patientIdentifier: 'ANC-1302',
    patientName: 'Tom Ford',
    assessedDate: '2026-08-22',
    score: 0.72,
    riskBand: 'moderate-neutropenia',
    flagCount: 0
  },
  {
    id: 'ANC-2026-0003',
    patientIdentifier: 'ANC-1303',
    patientName: 'Rita Moss',
    assessedDate: '2026-08-22',
    score: 0.16,
    riskBand: 'severe-neutropenia',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ANC-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 6.0,
        segmentedNeutrophilsPct: 58,
        bandsPct: 2,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    id: 'ANC-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 3.0,
        segmentedNeutrophilsPct: 40,
        bandsPct: 0,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    id: 'ANC-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 1.8,
        segmentedNeutrophilsPct: 40,
        bandsPct: 0,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  }
];
