import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PAS-2026-0001',
    patientIdentifier: 'DRM-5601',
    patientName: 'Amy Clark',
    assessedDate: '2026-08-22',
    score: 2.1,
    riskBand: 'mild-psoriasis',
    flagCount: 0
  },
  {
    id: 'PAS-2026-0002',
    patientIdentifier: 'DRM-5602',
    patientName: 'Liam Ward',
    assessedDate: '2026-08-22',
    score: 7.2,
    riskBand: 'moderate-psoriasis',
    flagCount: 0
  },
  {
    id: 'PAS-2026-0003',
    patientIdentifier: 'DRM-5603',
    patientName: 'Neil Ford',
    assessedDate: '2026-08-22',
    score: 24.0,
    riskBand: 'severe-psoriasis',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PAS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: 1,
        headSeveritySum: 3,
        upperArea: 1,
        upperSeveritySum: 3,
        trunkArea: 0,
        trunkSeveritySum: 0,
        lowerArea: 1,
        lowerSeveritySum: 3
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  },
  {
    id: 'PAS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: 1,
        headSeveritySum: 6,
        upperArea: 2,
        upperSeveritySum: 6,
        trunkArea: 1,
        trunkSeveritySum: 6,
        lowerArea: 1,
        lowerSeveritySum: 6
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  },
  {
    id: 'PAS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'dermatology'
      },
      identification: {
        patientIdentifier: 'DRM-5601'
      },
      pasi: {
        headArea: 3,
        headSeveritySum: 8,
        upperArea: 3,
        upperSeveritySum: 8,
        trunkArea: 3,
        trunkSeveritySum: 8,
        lowerArea: 3,
        lowerSeveritySum: 8
      },
      note: {
        clinicalNotes: 'Mild localized plaque psoriasis.'
      }
    }
  }
];
