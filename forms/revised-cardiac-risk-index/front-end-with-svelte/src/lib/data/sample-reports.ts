import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'RCR-2026-0001',
    patientIdentifier: 'PRE-3201',
    patientName: 'Philip Carter',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'class-i-low-risk',
    flagCount: 0
  },
  {
    id: 'RCR-2026-0002',
    patientIdentifier: 'PRE-3202',
    patientName: 'Norma Ellis',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'class-iii-elevated-risk',
    flagCount: 1
  },
  {
    id: 'RCR-2026-0003',
    patientIdentifier: 'PRE-3203',
    patientName: 'Graham Ross',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'class-iv-high-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'RCR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'no',
        ischaemicHeartDisease: 'no',
        heartFailure: 'no',
        cerebrovascularDisease: 'no',
        insulinTherapy: 'no',
        creatinineOver2: 'no'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  },
  {
    id: 'RCR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'yes',
        ischaemicHeartDisease: 'no',
        heartFailure: 'no',
        cerebrovascularDisease: 'no',
        insulinTherapy: 'no',
        creatinineOver2: 'no'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  },
  {
    id: 'RCR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'PRE-3201'
      },
      rcri: {
        highRiskSurgery: 'yes',
        ischaemicHeartDisease: 'yes',
        heartFailure: 'no',
        cerebrovascularDisease: 'no',
        insulinTherapy: 'no',
        creatinineOver2: 'no'
      },
      note: {
        clinicalNotes: 'Elective inguinal hernia repair.'
      }
    }
  }
];
