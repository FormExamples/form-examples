import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BTL-2026-0001',
    patientIdentifier: 'GER-2101',
    patientName: 'Evelyn Grant',
    assessedDate: '2026-08-22',
    score: 100,
    riskBand: 'slight-or-independent',
    flagCount: 0
  },
  {
    id: 'BTL-2026-0002',
    patientIdentifier: 'GER-2102',
    patientName: 'Albert Stone',
    assessedDate: '2026-08-22',
    score: 65,
    riskBand: 'moderate-dependency',
    flagCount: 0
  },
  {
    id: 'BTL-2026-0003',
    patientIdentifier: 'GER-2103',
    patientName: 'Brenda Fox',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'total-dependency',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BTL-2026-0001',
    data: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '10',
        bathing: '5',
        grooming: '5',
        dressing: '10',
        bowels: '10',
        bladder: '10',
        toiletUse: '10',
        transfers: '15',
        mobility: '15',
        stairs: '10'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  },
  {
    id: 'BTL-2026-0002',
    data: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '5',
        bathing: '5',
        grooming: '5',
        dressing: '5',
        bowels: '5',
        bladder: '5',
        toiletUse: '5',
        transfers: '10',
        mobility: '10',
        stairs: '5'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  },
  {
    id: 'BTL-2026-0003',
    data: {
      context: {
        clinicianName: 'OT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'geriatric-ward'
      },
      identification: {
        patientIdentifier: 'GER-2101'
      },
      adl: {
        feeding: '5',
        bathing: '5',
        grooming: '5',
        dressing: '5',
        bowels: '5',
        bladder: '5',
        toiletUse: '5',
        transfers: '5',
        mobility: '5',
        stairs: '5'
      },
      note: {
        clinicalNotes: 'Fully independent in personal ADLs.'
      }
    }
  }
];
