import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CDS-2026-0001',
    patientIdentifier: 'PED-5201',
    patientName: 'Leo Ward',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-dehydration',
    flagCount: 0
  },
  {
    id: 'CDS-2026-0002',
    patientIdentifier: 'PED-5202',
    patientName: 'Isla Cox',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'some-dehydration',
    flagCount: 0
  },
  {
    id: 'CDS-2026-0003',
    patientIdentifier: 'PED-5203',
    patientName: 'Ethan Khan',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'moderate-to-severe-dehydration',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CDS-2026-0001',
    data: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '0',
        eyes: '0',
        mucousMembranes: '0',
        tears: '0'
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  },
  {
    id: 'CDS-2026-0002',
    data: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '1',
        eyes: '1',
        mucousMembranes: '1',
        tears: '1'
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  },
  {
    id: 'CDS-2026-0003',
    data: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '2',
        eyes: '2',
        mucousMembranes: '2',
        tears: '2'
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  }
];
