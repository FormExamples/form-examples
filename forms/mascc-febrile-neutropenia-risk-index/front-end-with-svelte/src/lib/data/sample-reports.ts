import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MSC-2026-0001',
    patientIdentifier: 'MSC-1501',
    patientName: 'Claire Shaw',
    assessedDate: '2026-08-22',
    score: 26,
    riskBand: 'low-risk-outpatient-eligible',
    flagCount: 0
  },
  {
    id: 'MSC-2026-0002',
    patientIdentifier: 'MSC-1502',
    patientName: 'David Bell',
    assessedDate: '2026-08-22',
    score: 19,
    riskBand: 'high-risk-inpatient-iv-therapy',
    flagCount: 1
  },
  {
    id: 'MSC-2026-0003',
    patientIdentifier: 'MSC-1503',
    patientName: 'Arthur Moss',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'very-high-risk-critical-care',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MSC-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'no-or-mild',
        noHypotension: 'yes',
        noCopd: 'yes',
        solidTumourOrNoFungal: 'yes',
        noDehydrationIv: 'yes',
        outpatientStatus: 'yes',
        ageUnder60: 'yes'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    id: 'MSC-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'moderate',
        noHypotension: 'yes',
        noCopd: 'yes',
        solidTumourOrNoFungal: 'yes',
        noDehydrationIv: 'yes',
        outpatientStatus: 'no',
        ageUnder60: 'no'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    id: 'MSC-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'severe-or-moribund',
        noHypotension: 'no',
        noCopd: 'no',
        solidTumourOrNoFungal: 'no',
        noDehydrationIv: 'no',
        outpatientStatus: 'no',
        ageUnder60: 'no'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  }
];
