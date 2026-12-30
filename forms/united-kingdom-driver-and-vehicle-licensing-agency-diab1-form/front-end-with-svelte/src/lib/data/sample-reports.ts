import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'DB1-2026-0001',
    patientIdentifier: 'DVLA-6201',
    patientName: 'Alan Cooper',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'meets-dvla-standards',
    flagCount: 0
  },
  {
    id: 'DB1-2026-0002',
    patientIdentifier: 'DVLA-6202',
    patientName: 'Barry Evans',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'notify-dvla-medical-review',
    flagCount: 1
  },
  {
    id: 'DB1-2026-0003',
    patientIdentifier: 'DVLA-6203',
    patientName: 'Keith Shaw',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'must-not-drive-notify-dvla',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'DB1-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: 'group-1',
        insulinOrSulphonylurea: 'diet-or-non-hypo',
        severeHypoPast12Months: 'none',
        impairedHypoAwareness: 'no',
        glucoseMonitoringCompliant: 'yes',
        visualOrNeuropathyComplication: 'no'
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  },
  {
    id: 'DB1-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: 'group-2',
        insulinOrSulphonylurea: 'sulphonylurea',
        severeHypoPast12Months: 'one-episode',
        impairedHypoAwareness: 'no',
        glucoseMonitoringCompliant: 'yes',
        visualOrNeuropathyComplication: 'no'
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  },
  {
    id: 'DB1-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: 'group-1',
        insulinOrSulphonylurea: 'insulin',
        severeHypoPast12Months: 'two-or-more-awake',
        impairedHypoAwareness: 'yes',
        glucoseMonitoringCompliant: 'no',
        visualOrNeuropathyComplication: 'yes'
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  }
];
