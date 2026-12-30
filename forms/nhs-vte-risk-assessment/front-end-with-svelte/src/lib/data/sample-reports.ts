import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'VTE-2026-0001',
    patientIdentifier: 'VTE-5901',
    patientName: 'Sarah Bell',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-vte-risk-no-prophylaxis',
    flagCount: 0
  },
  {
    id: 'VTE-2026-0002',
    patientIdentifier: 'VTE-5902',
    patientName: 'Paul Cox',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'pharmacological-prophylaxis-indicated',
    flagCount: 1
  },
  {
    id: 'VTE-2026-0003',
    patientIdentifier: 'VTE-5903',
    patientName: 'Anne Grant',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'mechanical-prophylaxis-bleeding-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'VTE-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: 'no',
        majorSurgeryOrTrauma: 'no',
        patientVteRiskFactors: 'no',
        activeBleedingOrCoagulopathy: 'no',
        neurosurgeryLumbarOrStroke: 'no'
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  },
  {
    id: 'VTE-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: 'yes',
        majorSurgeryOrTrauma: 'no',
        patientVteRiskFactors: 'yes',
        activeBleedingOrCoagulopathy: 'no',
        neurosurgeryLumbarOrStroke: 'no'
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  },
  {
    id: 'VTE-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'acute-admission'
      },
      identification: {
        patientIdentifier: 'VTE-5901'
      },
      vte: {
        reducedMobility: 'yes',
        majorSurgeryOrTrauma: 'yes',
        patientVteRiskFactors: 'yes',
        activeBleedingOrCoagulopathy: 'yes',
        neurosurgeryLumbarOrStroke: 'yes'
      },
      note: {
        clinicalNotes: 'Day-case ambulatory admission, mobile.'
      }
    }
  }
];
