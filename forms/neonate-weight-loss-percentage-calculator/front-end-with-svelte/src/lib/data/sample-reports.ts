import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'NWL-2026-0001',
    patientIdentifier: 'NEO-9901',
    patientName: 'Baby Hall',
    assessedDate: '2026-08-22',
    score: 4.4,
    riskBand: 'expected-physiological-range',
    flagCount: 0
  },
  {
    id: 'NWL-2026-0002',
    patientIdentifier: 'NEO-9902',
    patientName: 'Baby Bell',
    assessedDate: '2026-08-22',
    score: 10.6,
    riskBand: 'significant-weight-loss-10-to-11-9',
    flagCount: 1
  },
  {
    id: 'NWL-2026-0003',
    patientIdentifier: 'NEO-9903',
    patientName: 'Baby Shaw',
    assessedDate: '2026-08-22',
    score: 13.5,
    riskBand: 'critical-weight-loss-12-plus',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'NWL-2026-0001',
    data: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3250,
        postnatalAgeDays: 4
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    id: 'NWL-2026-0002',
    data: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3520,
        postnatalAgeDays: 14
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  },
  {
    id: 'NWL-2026-0003',
    data: {
      context: {
        clinicianName: 'MW C. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'postnatal-ward'
      },
      identification: {
        patientIdentifier: 'NEO-9901'
      },
      neonate: {
        birthWeightGrams: 3400,
        currentWeightGrams: 3120,
        postnatalAgeDays: 5
      },
      note: {
        clinicalNotes: 'Day 4 routine postnatal weigh; feeding well.'
      }
    }
  }
];
