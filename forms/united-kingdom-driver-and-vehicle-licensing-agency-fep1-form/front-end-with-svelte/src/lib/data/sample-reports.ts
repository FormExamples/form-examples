import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FEP-2026-0001',
    patientIdentifier: 'DVLA-6601',
    patientName: 'Claire Ford',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'meets-group-1-standards',
    flagCount: 0
  },
  {
    id: 'FEP-2026-0002',
    patientIdentifier: 'DVLA-6602',
    patientName: 'Martin Shaw',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'dvla-review-or-temporary-cessation',
    flagCount: 0
  },
  {
    id: 'FEP-2026-0003',
    patientIdentifier: 'DVLA-6603',
    patientName: 'Gary Bell',
    assessedDate: '2026-08-22',
    score: 11,
    riskBand: 'must-not-drive-notify-dvla',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FEP-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-1',
        seizureHistory: 'seizure-free-over-12m',
        medicationWithdrawalActive: 'no',
        structuralBrainLesion: 'no'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  },
  {
    id: 'FEP-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-1',
        seizureHistory: 'asleep-only-pattern-over-1y',
        medicationWithdrawalActive: 'yes',
        structuralBrainLesion: 'no'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  },
  {
    id: 'FEP-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'neurology'
      },
      identification: {
        patientIdentifier: 'DVLA-6601'
      },
      fep: {
        licenceGroup: 'group-1',
        seizureHistory: 'first-unprovoked-under-6m',
        medicationWithdrawalActive: 'no',
        structuralBrainLesion: 'no'
      },
      note: {
        clinicalNotes: 'Seizure-free 3 years on stable lamotrigine.'
      }
    }
  }
];
