import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FIN-2026-0001',
    patientIdentifier: 'DM-3201',
    patientName: 'Amy White',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'FIN-2026-0002',
    patientIdentifier: 'DM-3202',
    patientName: 'Neil Cooper',
    assessedDate: '2026-08-22',
    score: 13,
    riskBand: 'moderate-risk',
    flagCount: 0
  },
  {
    id: 'FIN-2026-0003',
    patientIdentifier: 'DM-3203',
    patientName: 'Sandra Lewis',
    assessedDate: '2026-08-22',
    score: 26,
    riskBand: 'very-high-risk',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FIN-2026-0001',
    data: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: 'under-45',
        bmiBand: 'under-25',
        waistBand: 'low',
        dailyActivity30Min: 'yes',
        dailyFruitVeg: 'every-day',
        antihypertensiveMeds: 'no',
        historyHighGlucose: 'no',
        familyHistoryDiabetes: 'no'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    id: 'FIN-2026-0002',
    data: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: '45-54',
        bmiBand: '25-30',
        waistBand: 'moderate',
        dailyActivity30Min: 'yes',
        dailyFruitVeg: 'every-day',
        antihypertensiveMeds: 'no',
        historyHighGlucose: 'no',
        familyHistoryDiabetes: 'second-degree'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  },
  {
    id: 'FIN-2026-0003',
    data: {
      context: {
        clinicianName: 'Nurse A. Brooks',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DM-3201'
      },
      findrisc: {
        ageBand: '55-64',
        bmiBand: '25-30',
        waistBand: 'moderate',
        dailyActivity30Min: 'no',
        dailyFruitVeg: 'not-every-day',
        antihypertensiveMeds: 'yes',
        historyHighGlucose: 'no',
        familyHistoryDiabetes: 'no'
      },
      note: {
        clinicalNotes: 'Routine prevention screen.'
      }
    }
  }
];
