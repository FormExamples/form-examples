import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MAR-2026-0001',
    patientIdentifier: 'MAR-6001',
    patientName: 'Claire Bell',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'safe-administration-complete',
    flagCount: 0
  },
  {
    id: 'MAR-2026-0002',
    patientIdentifier: 'MAR-6002',
    patientName: 'David Moss',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'safety-check-gap-hold',
    flagCount: 1
  },
  {
    id: 'MAR-2026-0003',
    patientIdentifier: 'MAR-6003',
    patientName: 'Betty Shaw',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'critical-medication-safety-stop',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MAR-2026-0001',
    data: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'yes',
        allergyChecked: 'yes',
        highAlertDoubleChecked: 'double-checked',
        administrationStatus: 'given-on-time'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  },
  {
    id: 'MAR-2026-0002',
    data: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'yes',
        allergyChecked: 'yes',
        highAlertDoubleChecked: 'not-applicable',
        administrationStatus: 'withheld-clinical-reason'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  },
  {
    id: 'MAR-2026-0003',
    data: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'yes',
        allergyChecked: 'yes',
        highAlertDoubleChecked: 'missing-double-check',
        administrationStatus: 'given-on-time'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  }
];
