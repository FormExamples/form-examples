import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'RAS-2026-0001',
    patientIdentifier: 'ICU-3101',
    patientName: 'Daniela Brooks',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'target-alert-or-light-sedation',
    flagCount: 0
  },
  {
    id: 'RAS-2026-0002',
    patientIdentifier: 'ICU-3102',
    patientName: 'Martin Bell',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'agitated-or-combative',
    flagCount: 2
  },
  {
    id: 'RAS-2026-0003',
    patientIdentifier: 'ICU-3103',
    patientName: 'Irene Cole',
    assessedDate: '2026-08-22',
    score: -5,
    riskBand: 'unarousable',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'RAS-2026-0001',
    data: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '0',
        targetStatus: 'at-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    id: 'RAS-2026-0002',
    data: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '1',
        targetStatus: 'at-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  },
  {
    id: 'RAS-2026-0003',
    data: {
      context: {
        clinicianName: 'RN J. Morales',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-3101'
      },
      sedation: {
        rassLevel: '3',
        targetStatus: 'off-target'
      },
      note: {
        clinicalNotes: 'Alert, calm, ready for spontaneous breathing trial.'
      }
    }
  }
];
