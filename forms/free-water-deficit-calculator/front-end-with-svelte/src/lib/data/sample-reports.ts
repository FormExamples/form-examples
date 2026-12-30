import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FWD-2026-0001',
    patientIdentifier: 'FWD-7201',
    patientName: 'Alan Moore',
    assessedDate: '2026-08-22',
    score: 0.6,
    riskBand: 'no-free-water-deficit',
    flagCount: 0
  },
  {
    id: 'FWD-2026-0002',
    patientIdentifier: 'FWD-7202',
    patientName: 'Joan Hill',
    assessedDate: '2026-08-22',
    score: 2.36,
    riskBand: 'mild-moderate-hypernatraemia',
    flagCount: 0
  },
  {
    id: 'FWD-2026-0003',
    patientIdentifier: 'FWD-7203',
    patientName: 'Arthur Cox',
    assessedDate: '2026-08-22',
    score: 4.5,
    riskBand: 'severe-hypernatraemia',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FWD-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: 70,
        serumSodiumMmolL: 142,
        tbwGroup: 'adult-male'
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  },
  {
    id: 'FWD-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: 60,
        serumSodiumMmolL: 152,
        tbwGroup: 'elderly-female'
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  },
  {
    id: 'FWD-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: 65,
        serumSodiumMmolL: 162,
        tbwGroup: 'elderly-male'
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  }
];
