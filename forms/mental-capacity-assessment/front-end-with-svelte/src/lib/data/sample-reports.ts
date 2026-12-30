import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MCA-2026-0001',
    patientIdentifier: 'NHS-5501',
    patientName: 'Arthur Evans',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'has-capacity',
    flagCount: 0
  },
  {
    id: 'MCA-2026-0002',
    patientIdentifier: 'NHS-5502',
    patientName: 'Margaret Hill',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'lacks-capacity',
    flagCount: 2
  },
  {
    id: 'MCA-2026-0003',
    patientIdentifier: 'NHS-5503',
    patientName: 'Tariq Mahmood',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'defer-support-needed',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MCA-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'yes',
        canRetain: 'yes',
        canUseOrWeigh: 'yes',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'no',
        causativeNexus: ''
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    id: 'MCA-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'yes',
        canRetain: 'yes',
        canUseOrWeigh: 'yes',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'yes',
        causativeNexus: 'no'
      },
      bestInterests: {
        bestInterestsConsidered: 'no',
        validLpaOrAdrt: 'no',
        imcaRequired: 'no'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  },
  {
    id: 'MCA-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr M. Okafor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-ward'
      },
      identification: {
        patientIdentifier: 'NHS-5501'
      },
      decision: {
        specificDecision: 'Consent to elective hip arthroplasty',
        practicableStepsTaken: 'yes'
      },
      functional: {
        canUnderstand: 'yes',
        canRetain: 'no',
        canUseOrWeigh: 'no',
        canCommunicate: 'yes'
      },
      diagnostic: {
        impairmentPresent: 'yes',
        causativeNexus: 'yes'
      },
      bestInterests: {
        bestInterestsConsidered: 'yes',
        validLpaOrAdrt: 'yes',
        imcaRequired: 'yes'
      },
      note: {
        clinicalNotes: 'Patient clearly explained risks, benefits, and alternatives.'
      }
    }
  }
];
