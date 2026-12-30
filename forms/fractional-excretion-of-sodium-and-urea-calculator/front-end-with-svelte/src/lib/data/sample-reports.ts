import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FEN-2026-0001',
    patientIdentifier: 'AKI-7101',
    patientName: 'Brian Shaw',
    assessedDate: '2026-08-22',
    score: 0.15,
    riskBand: 'pre-renal-azotaemia',
    flagCount: 0
  },
  {
    id: 'FEN-2026-0002',
    patientIdentifier: 'AKI-7102',
    patientName: 'Helen Ross',
    assessedDate: '2026-08-22',
    score: 42.9,
    riskBand: 'indeterminate-aki',
    flagCount: 1
  },
  {
    id: 'FEN-2026-0003',
    patientIdentifier: 'AKI-7103',
    patientName: 'George Fox',
    assessedDate: '2026-08-22',
    score: 4.5,
    riskBand: 'intrinsic-renal-atn',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FEN-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 12,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 10,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'no'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    id: 'FEN-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 60,
        serumCreatinineUmolL: 180,
        urineCreatinineMmolL: 5.0,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'no'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  },
  {
    id: 'FEN-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'AKI-7101'
      },
      labs: {
        serumSodiumMmolL: 140,
        urineSodiumMmolL: 70,
        serumCreatinineUmolL: 270,
        urineCreatinineMmolL: 3.0,
        serumUreaMmolL: 14,
        urineUreaMmolL: 180,
        onDiuretics: 'no'
      },
      note: {
        clinicalNotes: 'Oliguric AKI post-gastroenteritis.'
      }
    }
  }
];
