import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CCR-2026-0001',
    patientIdentifier: 'ED-8301',
    patientName: 'Daniel Ward',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-imaging-indicated',
    flagCount: 0
  },
  {
    id: 'CCR-2026-0002',
    patientIdentifier: 'ED-8302',
    patientName: 'Olivia Price',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'imaging-indicated',
    flagCount: 1
  },
  {
    id: 'CCR-2026-0003',
    patientIdentifier: 'ED-8303',
    patientName: 'Arthur Bell',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'imaging-indicated',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CCR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'no',
        dangerousMechanism: 'no',
        paraesthesiasInExtremities: 'no'
      },
      lowRisk: {
        simpleRearEndMvc: 'yes',
        sittingPositionInEd: 'yes',
        ambulatoryAtAnyTime: 'yes',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'yes'
      },
      rotation: {
        canRotate45Degrees: 'yes'
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    id: 'CCR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'yes',
        dangerousMechanism: 'yes',
        paraesthesiasInExtremities: 'yes'
      },
      lowRisk: {
        simpleRearEndMvc: 'yes',
        sittingPositionInEd: 'yes',
        ambulatoryAtAnyTime: 'yes',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'yes'
      },
      rotation: {
        canRotate45Degrees: 'yes'
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    id: 'CCR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'no',
        dangerousMechanism: 'no',
        paraesthesiasInExtremities: 'no'
      },
      lowRisk: {
        simpleRearEndMvc: 'no',
        sittingPositionInEd: 'no',
        ambulatoryAtAnyTime: 'no',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'no'
      },
      rotation: {
        canRotate45Degrees: ''
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  }
];
