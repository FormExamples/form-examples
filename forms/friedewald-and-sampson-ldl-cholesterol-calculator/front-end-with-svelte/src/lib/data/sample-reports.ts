import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'LDL-2026-0001',
    patientIdentifier: 'LIP-7801',
    patientName: 'Julia Ford',
    assessedDate: '2026-08-22',
    score: 2.4,
    riskBand: 'optimal-or-near-optimal-ldl',
    flagCount: 0
  },
  {
    id: 'LDL-2026-0002',
    patientIdentifier: 'LIP-7802',
    patientName: 'Paul Moss',
    assessedDate: '2026-08-22',
    score: 3.5,
    riskBand: 'elevated-ldl',
    flagCount: 1
  },
  {
    id: 'LDL-2026-0003',
    patientIdentifier: 'LIP-7803',
    patientName: 'Derek Hall',
    assessedDate: '2026-08-22',
    score: 5.8,
    riskBand: 'very-high-ldl-fh-screen',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'LDL-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: 4.4,
        hdlCholesterolMmolL: 1.5,
        triglyceridesMmolL: 1.1
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  },
  {
    id: 'LDL-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: 6.8,
        hdlCholesterolMmolL: 1.0,
        triglyceridesMmolL: 6.0
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  },
  {
    id: 'LDL-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'LIP-7801'
      },
      lipids: {
        totalCholesterolMmolL: 7.8,
        hdlCholesterolMmolL: 1.2,
        triglyceridesMmolL: 1.5
      },
      note: {
        clinicalNotes: 'Routine lipid check.'
      }
    }
  }
];
