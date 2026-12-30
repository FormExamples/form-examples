import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MDF-2026-0001',
    patientIdentifier: 'HEP-4301',
    patientName: 'Paul Bennett',
    assessedDate: '2026-08-22',
    score: 14.2,
    riskBand: 'non-severe-alcoholic-hepatitis',
    flagCount: 0
  },
  {
    id: 'MDF-2026-0002',
    patientIdentifier: 'HEP-4302',
    patientName: 'Kevin Walsh',
    assessedDate: '2026-08-22',
    score: 47.6,
    riskBand: 'severe-alcoholic-hepatitis',
    flagCount: 1
  },
  {
    id: 'MDF-2026-0003',
    patientIdentifier: 'HEP-4303',
    patientName: 'Donna Reed',
    assessedDate: '2026-08-22',
    score: 61.5,
    riskBand: 'severe-alcoholic-hepatitis',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MDF-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'HEP-4301'
      },
      labs: {
        patientPtSec: 14.0,
        controlPtSec: 12.0,
        bilirubinUmolL: 85.5,
        infectionScreened: 'yes'
      },
      note: {
        clinicalNotes: 'Mild alcoholic hepatitis, nutrition and alcohol team involved.'
      }
    }
  },
  {
    id: 'MDF-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'HEP-4301'
      },
      labs: {
        patientPtSec: 22.0,
        controlPtSec: 12.0,
        bilirubinUmolL: 265.0,
        infectionScreened: 'no'
      },
      note: {
        clinicalNotes: 'Mild alcoholic hepatitis, nutrition and alcohol team involved.'
      }
    }
  },
  {
    id: 'MDF-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'HEP-4301'
      },
      labs: {
        patientPtSec: null,
        controlPtSec: null,
        bilirubinUmolL: null,
        infectionScreened: ''
      },
      note: {
        clinicalNotes: 'Mild alcoholic hepatitis, nutrition and alcohol team involved.'
      }
    }
  }
];
