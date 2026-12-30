import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'SBG-2026-0001',
    patientIdentifier: 'OSA-3301',
    patientName: 'Laura Bell',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk-osa',
    flagCount: 0
  },
  {
    id: 'SBG-2026-0002',
    patientIdentifier: 'OSA-3302',
    patientName: 'Keith Hunt',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'intermediate-risk-osa',
    flagCount: 1
  },
  {
    id: 'SBG-2026-0003',
    patientIdentifier: 'OSA-3303',
    patientName: 'Trevor Shaw',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'high-risk-osa',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'SBG-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: 'no',
        tired: 'no',
        observedApnoea: 'no',
        bloodPressure: 'no',
        bmiOver35: 'no',
        ageOver50: 'no',
        neckOver40: 'no',
        maleGender: 'no'
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  },
  {
    id: 'SBG-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: 'yes',
        tired: 'yes',
        observedApnoea: 'no',
        bloodPressure: 'no',
        bmiOver35: 'no',
        ageOver50: 'no',
        neckOver40: 'no',
        maleGender: 'yes'
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  },
  {
    id: 'SBG-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Lin',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:30',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'OSA-3301'
      },
      sb: {
        snoring: 'yes',
        tired: 'yes',
        observedApnoea: 'yes',
        bloodPressure: 'yes',
        bmiOver35: 'yes',
        ageOver50: 'yes',
        neckOver40: 'yes',
        maleGender: 'yes'
      },
      note: {
        clinicalNotes: 'No OSA symptoms.'
      }
    }
  }
];
