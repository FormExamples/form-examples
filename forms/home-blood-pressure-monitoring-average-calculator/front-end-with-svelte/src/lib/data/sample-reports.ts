import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'HBP-2026-0001',
    patientIdentifier: 'HBP-1101',
    patientName: 'Claire Bell',
    assessedDate: '2026-08-22',
    score: 124,
    riskBand: 'normotensive-hbpm',
    flagCount: 0
  },
  {
    id: 'HBP-2026-0002',
    patientIdentifier: 'HBP-1102',
    patientName: 'Paul Moss',
    assessedDate: '2026-08-22',
    score: 142,
    riskBand: 'stage-1-hypertension',
    flagCount: 0
  },
  {
    id: 'HBP-2026-0003',
    patientIdentifier: 'HBP-1103',
    patientName: 'Arthur Ford',
    assessedDate: '2026-08-22',
    score: 184,
    riskBand: 'severe-hypertension-same-day-review',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'HBP-2026-0001',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 124,
        day2Dbp: 76,
        day3Sbp: 126,
        day3Dbp: 78,
        day4Sbp: 122,
        day4Dbp: 76,
        day5Sbp: 124,
        day5Dbp: 74
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  },
  {
    id: 'HBP-2026-0002',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 144,
        day2Dbp: 88,
        day3Sbp: 140,
        day3Dbp: 86,
        day4Sbp: 142,
        day4Dbp: 90,
        day5Sbp: 142,
        day5Dbp: 88
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  },
  {
    id: 'HBP-2026-0003',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'HBP-1101'
      },
      bp: {
        day2Sbp: 160,
        day2Dbp: 98,
        day3Sbp: 156,
        day3Dbp: 96,
        day4Sbp: 158,
        day4Dbp: 100,
        day5Sbp: 158,
        day5Dbp: 98
      },
      note: {
        clinicalNotes: 'Validated upper-arm cuff; Day 1 excluded per NICE NG136.'
      }
    }
  }
];
