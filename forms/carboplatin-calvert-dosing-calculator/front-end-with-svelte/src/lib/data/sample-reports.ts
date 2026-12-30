import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CLV-2026-0001',
    patientIdentifier: 'ONC-1201',
    patientName: 'Helen Shaw',
    assessedDate: '2026-08-22',
    score: 525,
    riskBand: 'standard-calvert-dose',
    flagCount: 0
  },
  {
    id: 'CLV-2026-0002',
    patientIdentifier: 'ONC-1202',
    patientName: 'Mark Ford',
    assessedDate: '2026-08-22',
    score: 900,
    riskBand: 'capped-at-gfr-125-limit',
    flagCount: 1
  },
  {
    id: 'CLV-2026-0003',
    patientIdentifier: 'ONC-1203',
    patientName: 'Joan Bell',
    assessedDate: '2026-08-22',
    score: 200,
    riskBand: 'severe-renal-hold-review',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CLV-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: 5,
        gfrMlMin: 80
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  },
  {
    id: 'CLV-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: 6,
        gfrMlMin: 150
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  },
  {
    id: 'CLV-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm S. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ONC-1201'
      },
      chemo: {
        targetAuc: 5,
        gfrMlMin: 15
      },
      note: {
        clinicalNotes: 'Carboplatin AUC 5 Cycle 1; measured Cr-51 EDTA GFR 80 mL/min.'
      }
    }
  }
];
