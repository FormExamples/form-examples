import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'KRV-2026-0001',
    patientIdentifier: 'HRZ-7901',
    patientName: 'Claire Ford',
    assessedDate: '2026-08-22',
    score: 135,
    riskBand: 'moderate-aerobic-zone',
    flagCount: 0
  },
  {
    id: 'KRV-2026-0002',
    patientIdentifier: 'HRZ-7902',
    patientName: 'Peter Bell',
    assessedDate: '2026-08-22',
    score: 115,
    riskBand: 'light-recovery-rehab-zone',
    flagCount: 1
  },
  {
    id: 'KRV-2026-0003',
    patientIdentifier: 'HRZ-7903',
    patientName: 'Alex Shaw',
    assessedDate: '2026-08-22',
    score: 173,
    riskBand: 'vigorous-anaerobic-zone',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'KRV-2026-0001',
    data: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 50,
        restingHeartRateBpm: 65,
        targetIntensityPct: 65,
        onBetaBlocker: 'no'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    id: 'KRV-2026-0002',
    data: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 68,
        restingHeartRateBpm: 58,
        targetIntensityPct: 50,
        onBetaBlocker: 'yes'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  },
  {
    id: 'KRV-2026-0003',
    data: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'cardiac-rehab'
      },
      identification: {
        patientIdentifier: 'HRZ-7901'
      },
      cardio: {
        ageYears: 35,
        restingHeartRateBpm: 105,
        targetIntensityPct: 85,
        onBetaBlocker: 'no'
      },
      note: {
        clinicalNotes: 'Phase III aerobic endurance prescription.'
      }
    }
  }
];
