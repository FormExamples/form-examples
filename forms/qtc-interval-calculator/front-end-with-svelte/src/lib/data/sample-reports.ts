import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'QTC-2026-0001',
    patientIdentifier: 'ECG-3801',
    patientName: 'David Shaw',
    assessedDate: '2026-08-22',
    score: 411,
    riskBand: 'normal-qtc',
    flagCount: 0
  },
  {
    id: 'QTC-2026-0002',
    patientIdentifier: 'ECG-3802',
    patientName: 'Hannah Reid',
    assessedDate: '2026-08-22',
    score: 476,
    riskBand: 'prolonged-qtc',
    flagCount: 1
  },
  {
    id: 'QTC-2026-0003',
    patientIdentifier: 'ECG-3803',
    patientName: 'Victor Grant',
    assessedDate: '2026-08-22',
    score: 524,
    riskBand: 'critical-tdp-risk',
    flagCount: 3
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'QTC-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: 390,
        heartRateBpm: 70,
        sex: 'male',
        qtProlongingMeds: 'no'
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  },
  {
    id: 'QTC-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: 440,
        heartRateBpm: 76,
        sex: 'female',
        qtProlongingMeds: 'yes'
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  },
  {
    id: 'QTC-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Kapoor',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'ECG-3801'
      },
      ecg: {
        qtMs: 420,
        heartRateBpm: 116,
        sex: 'male',
        qtProlongingMeds: 'yes'
      },
      note: {
        clinicalNotes: 'Baseline ECG before starting macrolide.'
      }
    }
  }
];
