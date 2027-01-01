import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PSH-2026-0001',
    patientIdentifier: 'WND-6101',
    patientName: 'Mabel Ford',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'mild-or-healing-wound',
    flagCount: 0
  },
  {
    id: 'PSH-2026-0002',
    patientIdentifier: 'WND-6102',
    patientName: 'Arthur Reid',
    assessedDate: '2026-08-22',
    score: 9,
    riskBand: 'moderate-wound-active-care',
    flagCount: 0
  },
  {
    id: 'PSH-2026-0003',
    patientIdentifier: 'WND-6103',
    patientName: 'Joan Moss',
    assessedDate: '2026-08-22',
    score: 17,
    riskBand: 'severe-complex-wound',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PSH-2026-0001',
    data: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-1',
        lengthXWidth: '1',
        exudateAmount: '0',
        tissueType: '1'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    id: 'PSH-2026-0002',
    data: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-2',
        lengthXWidth: '3',
        exudateAmount: '1',
        tissueType: '2'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    id: 'PSH-2026-0003',
    data: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-3',
        lengthXWidth: '6',
        exudateAmount: '2',
        tissueType: '3'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  }
];
