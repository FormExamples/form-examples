import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'A1C-2026-0001',
    patientIdentifier: 'A1C-8601',
    patientName: 'Owen Ford',
    assessedDate: '2026-08-22',
    score: 6.0,
    riskBand: 'normal-glycaemia',
    flagCount: 0
  },
  {
    id: 'A1C-2026-0002',
    patientIdentifier: 'A1C-8602',
    patientName: 'Carol Moss',
    assessedDate: '2026-08-22',
    score: 7.4,
    riskBand: 'non-diabetic-hyperglycaemia',
    flagCount: 0
  },
  {
    id: 'A1C-2026-0003',
    patientIdentifier: 'A1C-8603',
    patientName: 'Terry Bell',
    assessedDate: '2026-08-22',
    score: 13.0,
    riskBand: 'markedly-elevated-diabetes',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'A1C-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 36,
        alteredRbcTurnover: 'no'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  },
  {
    id: 'A1C-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 45,
        alteredRbcTurnover: 'no'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  },
  {
    id: 'A1C-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'A1C-8601'
      },
      glycaemia: {
        hba1cIfccMmolMol: 58,
        alteredRbcTurnover: 'no'
      },
      note: {
        clinicalNotes: 'Normal annual HbA1c.'
      }
    }
  }
];
