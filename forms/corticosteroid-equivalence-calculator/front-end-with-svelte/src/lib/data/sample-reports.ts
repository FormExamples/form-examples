import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'STE-2026-0001',
    patientIdentifier: 'STR-9101',
    patientName: 'Owen Ford',
    assessedDate: '2026-08-22',
    score: 5.0,
    riskBand: 'physiologic-or-low-dose',
    flagCount: 0
  },
  {
    id: 'STE-2026-0002',
    patientIdentifier: 'STR-9102',
    patientName: 'Lucy Bell',
    assessedDate: '2026-08-22',
    score: 30.0,
    riskBand: 'short-course-moderate-steroid',
    flagCount: 0
  },
  {
    id: 'STE-2026-0003',
    patientIdentifier: 'STR-9103',
    patientName: 'Alan Moss',
    assessedDate: '2026-08-22',
    score: 40.0,
    riskBand: 'supraphysiologic-adrenal-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'STE-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: 'hydrocortisone',
        dailyDoseMg: 20,
        durationWeeks: 1
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  },
  {
    id: 'STE-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: 'prednisolone',
        dailyDoseMg: 30,
        durationWeeks: 1
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  },
  {
    id: 'STE-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'STR-9101'
      },
      steroid: {
        corticosteroidAgent: 'dexamethasone',
        dailyDoseMg: 6,
        durationWeeks: 6
      },
      note: {
        clinicalNotes: 'Physiologic glucocorticoid equivalence check.'
      }
    }
  }
];
