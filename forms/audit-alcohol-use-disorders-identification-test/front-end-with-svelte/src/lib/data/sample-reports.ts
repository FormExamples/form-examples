import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'AUD-2026-0001',
    patientIdentifier: 'ALC-4701',
    patientName: 'Mark Evans',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk-drinking',
    flagCount: 0
  },
  {
    id: 'AUD-2026-0002',
    patientIdentifier: 'ALC-4702',
    patientName: 'Craig Hill',
    assessedDate: '2026-08-22',
    score: 16,
    riskBand: 'higher-risk-harmful',
    flagCount: 1
  },
  {
    id: 'AUD-2026-0003',
    patientIdentifier: 'ALC-4703',
    patientName: 'Terry Cole',
    assessedDate: '2026-08-22',
    score: 40,
    riskBand: 'possible-alcohol-dependence',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'AUD-2026-0001',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '0',
        q2TypicalUnits: '0',
        q3BingeFreq: '0',
        q4ImpairedControl: '0',
        q5FailedExpectations: '0',
        q6MorningDrink: '0',
        q7GuiltRemorse: '0',
        q8Blackouts: '0',
        q9AlcoholInjury: '0',
        q10OthersConcerned: '0'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    id: 'AUD-2026-0002',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '1',
        q2TypicalUnits: '1',
        q3BingeFreq: '1',
        q4ImpairedControl: '1',
        q5FailedExpectations: '1',
        q6MorningDrink: '1',
        q7GuiltRemorse: '1',
        q8Blackouts: '1',
        q9AlcoholInjury: '2',
        q10OthersConcerned: '2'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  },
  {
    id: 'AUD-2026-0003',
    data: {
      context: {
        clinicianName: 'RN S. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ALC-4701'
      },
      aud: {
        q1Frequency: '2',
        q2TypicalUnits: '2',
        q3BingeFreq: '2',
        q4ImpairedControl: '2',
        q5FailedExpectations: '2',
        q6MorningDrink: '2',
        q7GuiltRemorse: '2',
        q8Blackouts: '2',
        q9AlcoholInjury: '0',
        q10OthersConcerned: '0'
      },
      note: {
        clinicalNotes: 'Abstinent / low-risk.'
      }
    }
  }
];
