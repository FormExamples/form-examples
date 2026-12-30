import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'DOL-2026-0001',
    patientIdentifier: 'DOL-6501',
    patientName: 'Arthur Green',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'dols-not-triggered-review-restrictions',
    flagCount: 0
  },
  {
    id: 'DOL-2026-0002',
    patientIdentifier: 'DOL-6502',
    patientName: 'Edith Morris',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'standard-dols-request-required',
    flagCount: 0
  },
  {
    id: 'DOL-2026-0003',
    patientIdentifier: 'DOL-6503',
    patientName: 'Harold Ward',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'urgent-and-standard-dols-required',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'DOL-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'no',
        continuousSupervision: 'no',
        notFreeToLeave: 'no',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    id: 'DOL-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'no',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    id: 'DOL-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'yes',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  }
];
