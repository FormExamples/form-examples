import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PHN-2026-0001',
    patientIdentifier: 'TDM-9501',
    patientName: 'Graham Moss',
    assessedDate: '2026-08-22',
    score: 15.2,
    riskBand: 'therapeutic-phenytoin',
    flagCount: 0
  },
  {
    id: 'PHN-2026-0002',
    patientIdentifier: 'TDM-9502',
    patientName: 'Diane Hill',
    assessedDate: '2026-08-22',
    score: 6.7,
    riskBand: 'subtherapeutic-phenytoin',
    flagCount: 0
  },
  {
    id: 'PHN-2026-0003',
    patientIdentifier: 'TDM-9503',
    patientName: 'Frank Cox',
    assessedDate: '2026-08-22',
    score: 33.3,
    riskBand: 'toxic-phenytoin',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PHN-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: 10.0,
        serumAlbuminGL: 28,
        crclUnder10: 'no'
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  },
  {
    id: 'PHN-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: 6.0,
        serumAlbuminGL: 40,
        crclUnder10: 'no'
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  },
  {
    id: 'PHN-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'TDM-9501'
      },
      tdm: {
        measuredPhenytoinMgL: 12.0,
        serumAlbuminGL: 26,
        crclUnder10: 'yes'
      },
      note: {
        clinicalNotes: 'Hypoalbuminaemic ICU trough phenytoin check.'
      }
    }
  }
];
