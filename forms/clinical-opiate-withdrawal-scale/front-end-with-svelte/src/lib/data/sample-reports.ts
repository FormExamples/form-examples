import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'COW-2026-0001',
    patientIdentifier: 'OP-1201',
    patientName: 'Liam Reed',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-active-withdrawal',
    flagCount: 0
  },
  {
    id: 'COW-2026-0002',
    patientIdentifier: 'OP-1202',
    patientName: 'Sara Flynn',
    assessedDate: '2026-08-22',
    score: 21,
    riskBand: 'moderate-withdrawal',
    flagCount: 1
  },
  {
    id: 'COW-2026-0003',
    patientIdentifier: 'OP-1203',
    patientName: 'Mark Dean',
    assessedDate: '2026-08-22',
    score: 48,
    riskBand: 'severe-withdrawal',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'COW-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '0',
        sweating: '0',
        restlessness: '0',
        pupilSize: '0',
        boneJointAches: '0',
        runnyNoseTearing: '0',
        giUpset: '0',
        tremor: '0',
        yawning: '0',
        anxietyIrritability: '0',
        goosefleshSkin: '0'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    id: 'COW-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '1',
        sweating: '1',
        restlessness: '1',
        pupilSize: '1',
        boneJointAches: '1',
        runnyNoseTearing: '1',
        giUpset: '1',
        tremor: '1',
        yawning: '1',
        anxietyIrritability: '1',
        goosefleshSkin: '0'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    id: 'COW-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '2',
        sweating: '2',
        restlessness: '3',
        pupilSize: '2',
        boneJointAches: '2',
        runnyNoseTearing: '2',
        giUpset: '2',
        tremor: '2',
        yawning: '2',
        anxietyIrritability: '2',
        goosefleshSkin: '0'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  }
];
