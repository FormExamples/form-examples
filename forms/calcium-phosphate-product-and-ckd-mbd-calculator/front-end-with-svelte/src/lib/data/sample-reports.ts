import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MBD-2026-0001',
    patientIdentifier: 'MBD-1701',
    patientName: 'Graham Ford',
    assessedDate: '2026-08-22',
    score: 2.76,
    riskBand: 'within-ckd-mbd-targets',
    flagCount: 0
  },
  {
    id: 'MBD-2026-0002',
    patientIdentifier: 'MBD-1702',
    patientName: 'Helen Bell',
    assessedDate: '2026-08-22',
    score: 3.84,
    riskBand: 'individual-mineral-abnormality',
    flagCount: 0
  },
  {
    id: 'MBD-2026-0003',
    patientIdentifier: 'MBD-1703',
    patientName: 'Arthur Shaw',
    assessedDate: '2026-08-22',
    score: 5.5,
    riskBand: 'high-vascular-calcification-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MBD-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.3,
        serumPhosphateMmolL: 1.2
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    id: 'MBD-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.2,
        serumPhosphateMmolL: 1.7
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  },
  {
    id: 'MBD-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'nephrology'
      },
      identification: {
        patientIdentifier: 'MBD-1701'
      },
      mbd: {
        correctedCalciumMmolL: 2.5,
        serumPhosphateMmolL: 2.2
      },
      note: {
        clinicalNotes: 'Monthly haemodialysis CKD-MBD bloods.'
      }
    }
  }
];
