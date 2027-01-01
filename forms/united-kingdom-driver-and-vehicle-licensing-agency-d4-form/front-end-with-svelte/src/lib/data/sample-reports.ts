import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'D4M-2026-0001',
    patientIdentifier: 'DVLA-6301',
    patientName: 'Stuart Grant',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'meets-group2-d4-standards',
    flagCount: 0
  },
  {
    id: 'D4M-2026-0002',
    patientIdentifier: 'DVLA-6302',
    patientName: 'Trevor Hall',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'dvla-assessment-required',
    flagCount: 0
  },
  {
    id: 'D4M-2026-0003',
    patientIdentifier: 'DVLA-6303',
    patientName: 'Nigel Brooks',
    assessedDate: '2026-08-22',
    score: 15,
    riskBand: 'refer-dvla-do-not-drive-group2',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'D4M-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'yes',
        neurologicalClear: 'yes',
        cardiacBpClear: 'yes',
        sleepApnoeaControlled: 'yes',
        diabetesStatus: 'none-or-diet',
        psychiatricSubstanceClear: 'yes',
        musculoskeletalClear: 'yes'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    id: 'D4M-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'yes',
        neurologicalClear: 'yes',
        cardiacBpClear: 'yes',
        sleepApnoeaControlled: 'yes',
        diabetesStatus: 'none-or-diet',
        psychiatricSubstanceClear: 'yes',
        musculoskeletalClear: 'no'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    id: 'D4M-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'no',
        neurologicalClear: 'no',
        cardiacBpClear: 'no',
        sleepApnoeaControlled: 'no',
        diabetesStatus: 'none-or-diet',
        psychiatricSubstanceClear: 'no',
        musculoskeletalClear: 'yes'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  }
];
