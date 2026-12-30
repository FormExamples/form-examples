import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'HRT-2026-0001',
    patientIdentifier: 'ED-8101',
    patientName: 'Samira Noor',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'HRT-2026-0002',
    patientIdentifier: 'ED-8102',
    patientName: 'Martin Cole',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'moderate-risk',
    flagCount: 1
  },
  {
    id: 'HRT-2026-0003',
    patientIdentifier: 'ED-8103',
    patientName: 'Robert King',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'high-risk',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'HRT-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'slightly-suspicious',
        ecg: 'normal',
        ageBand: 'under-45',
        riskFactors: 'none',
        troponin: 'normal'
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  },
  {
    id: 'HRT-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'moderately-suspicious',
        ecg: 'nonspecific-repolarisation',
        ageBand: '45-to-64',
        riskFactors: 'one-to-two',
        troponin: 'one-to-three-x-uln'
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  },
  {
    id: 'HRT-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'highly-suspicious',
        ecg: 'significant-st-deviation',
        ageBand: '65-or-older',
        riskFactors: 'three-or-atherosclerosis',
        troponin: 'over-three-x-uln'
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  }
];
