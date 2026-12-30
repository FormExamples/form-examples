import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'TTR-2026-0001',
    patientIdentifier: 'INR-9401',
    patientName: 'Peter Ford',
    assessedDate: '2026-08-22',
    score: 80.0,
    riskBand: 'adequate-anticoagulation-control',
    flagCount: 0
  },
  {
    id: 'TTR-2026-0002',
    patientIdentifier: 'INR-9402',
    patientName: 'Joan Bell',
    assessedDate: '2026-08-22',
    score: 50.0,
    riskBand: 'poor-anticoagulation-control',
    flagCount: 1
  },
  {
    id: 'TTR-2026-0003',
    patientIdentifier: 'INR-9403',
    patientName: 'Arthur Shaw',
    assessedDate: '2026-08-22',
    score: 40.0,
    riskBand: 'critical-supratherapeutic-inr',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'TTR-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: 10,
        testsInRange: 8,
        latestInr: 2.4
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  },
  {
    id: 'TTR-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: 10,
        testsInRange: 5,
        latestInr: 1.7
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  },
  {
    id: 'TTR-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'anticoagulation-clinic'
      },
      identification: {
        patientIdentifier: 'INR-9401'
      },
      warfarin: {
        totalInrTests: 10,
        testsInRange: 4,
        latestInr: 7.4
      },
      note: {
        clinicalNotes: 'Stable target 2.0\u20133.0.'
      }
    }
  }
];
