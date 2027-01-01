import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PR7-2026-0001',
    patientIdentifier: 'FRA-5001',
    patientName: 'Mavis Turner',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'negative-frailty-screen',
    flagCount: 0
  },
  {
    id: 'PR7-2026-0002',
    patientIdentifier: 'FRA-5002',
    patientName: 'Norman Bell',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'positive-frailty-screen',
    flagCount: 1
  },
  {
    id: 'PR7-2026-0003',
    patientIdentifier: 'FRA-5003',
    patientName: 'Walter Moss',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'high-frailty-cga-urgent',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PR7-2026-0001',
    data: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: 'no',
        maleSex: 'no',
        healthLimitsActivities: 'no',
        needRegularHelp: 'no',
        healthRequiresStayingHome: 'no',
        canCountOnSomeone: 'yes',
        usesMobilityAid: 'no'
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  },
  {
    id: 'PR7-2026-0002',
    data: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: 'yes',
        maleSex: 'no',
        healthLimitsActivities: 'yes',
        needRegularHelp: 'no',
        healthRequiresStayingHome: 'no',
        canCountOnSomeone: 'yes',
        usesMobilityAid: 'yes'
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  },
  {
    id: 'PR7-2026-0003',
    data: {
      context: {
        clinicianName: 'RN E. Ward',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'FRA-5001'
      },
      p7: {
        ageOver85: 'yes',
        maleSex: 'yes',
        healthLimitsActivities: 'yes',
        needRegularHelp: 'yes',
        healthRequiresStayingHome: 'yes',
        canCountOnSomeone: 'no',
        usesMobilityAid: 'yes'
      },
      note: {
        clinicalNotes: 'Active independent 74-year-old.'
      }
    }
  }
];
