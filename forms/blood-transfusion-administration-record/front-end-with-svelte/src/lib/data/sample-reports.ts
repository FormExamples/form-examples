import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BTR-2026-0001',
    patientIdentifier: 'BT-4101',
    patientName: 'Anne Brooks',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'safe-completed',
    flagCount: 0
  },
  {
    id: 'BTR-2026-0002',
    patientIdentifier: 'BT-4102',
    patientName: 'David Hall',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'pause-clinical-review',
    flagCount: 0
  },
  {
    id: 'BTR-2026-0003',
    patientIdentifier: 'BT-4103',
    patientName: 'Janet Cole',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'stop-emergency-reaction',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BTR-2026-0001',
    data: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'yes',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'yes',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'yes',
        reactionSeverity: 'none'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  },
  {
    id: 'BTR-2026-0002',
    data: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'yes',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'yes',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'no',
        reactionSeverity: 'mild-febrile-allergic'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  },
  {
    id: 'BTR-2026-0003',
    data: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'no',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'no',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'yes',
        reactionSeverity: 'none'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  }
];
