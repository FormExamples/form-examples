import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'NOS-2026-0001',
    patientIdentifier: 'ELC-3901',
    patientName: 'Julia Scott',
    assessedDate: '2026-08-22',
    score: 140.0,
    riskBand: 'normal-electrolytes-and-osmolality',
    flagCount: 0
  },
  {
    id: 'NOS-2026-0002',
    patientIdentifier: 'ELC-3902',
    patientName: 'Henry Cole',
    assessedDate: '2026-08-22',
    score: 131.0,
    riskBand: 'abnormal-sodium-or-osmolality',
    flagCount: 0
  },
  {
    id: 'NOS-2026-0003',
    patientIdentifier: 'ELC-3903',
    patientName: 'Arthur Dean',
    assessedDate: '2026-08-22',
    score: 157.8,
    riskBand: 'critical-dysnatraemia-or-osmolar-gap',
    flagCount: 3
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'NOS-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: 140,
        glucoseMmolL: 5.2,
        ureaMmolL: 5.0,
        measuredOsmolalityMosmKg: 292
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  },
  {
    id: 'NOS-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: 131,
        glucoseMmolL: 5.5,
        ureaMmolL: 4.5,
        measuredOsmolalityMosmKg: 276
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  },
  {
    id: 'NOS-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr M. Rossi',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'ELC-3901'
      },
      labs: {
        measuredSodiumMmolL: 145,
        glucoseMmolL: 50.0,
        ureaMmolL: 18.0,
        measuredOsmolalityMosmKg: 385
      },
      note: {
        clinicalNotes: 'Normal electrolyte and osmolality screen.'
      }
    }
  }
];
