import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'LAW-2026-0001',
    patientIdentifier: 'GER-2201',
    patientName: 'Rosemary Clark',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'high-function-independent',
    flagCount: 0
  },
  {
    id: 'LAW-2026-0002',
    patientIdentifier: 'GER-2202',
    patientName: 'Walter Young',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'moderate-impairment',
    flagCount: 2
  },
  {
    id: 'LAW-2026-0003',
    patientIdentifier: 'GER-2203',
    patientName: 'Mavis Cook',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-function-dependent',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'LAW-2026-0001',
    data: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: 'independent',
        shopping: 'independent',
        foodPreparation: 'independent',
        housekeeping: 'independent',
        laundry: 'independent',
        transportation: 'independent',
        medications: 'independent',
        finances: 'independent'
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  },
  {
    id: 'LAW-2026-0002',
    data: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: 'independent',
        shopping: 'independent',
        foodPreparation: 'independent',
        housekeeping: 'independent',
        laundry: 'independent',
        transportation: 'dependent',
        medications: 'dependent',
        finances: 'dependent'
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  },
  {
    id: 'LAW-2026-0003',
    data: {
      context: {
        clinicianName: 'OT K. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'geriatric-clinic'
      },
      identification: {
        patientIdentifier: 'GER-2201'
      },
      iadl: {
        telephone: 'dependent',
        shopping: 'dependent',
        foodPreparation: 'dependent',
        housekeeping: 'dependent',
        laundry: 'dependent',
        transportation: 'dependent',
        medications: 'dependent',
        finances: 'dependent'
      },
      note: {
        clinicalNotes: 'Manages home, medications, and finances independently.'
      }
    }
  }
];
