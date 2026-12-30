import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'APF-2026-0001',
    patientIdentifier: 'ANA-2401',
    patientName: 'Gary Wilson',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'APF-2026-0002',
    patientIdentifier: 'ANA-2402',
    patientName: 'Laura Bell',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'moderate-risk',
    flagCount: 0
  },
  {
    id: 'APF-2026-0003',
    patientIdentifier: 'ANA-2403',
    patientName: 'Helen Ross',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'high-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'APF-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: 'no',
        nonSmoker: 'no',
        historyPonvOrMotionSickness: 'no',
        postopOpioidsExpected: 'no'
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  },
  {
    id: 'APF-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: 'yes',
        nonSmoker: 'yes',
        historyPonvOrMotionSickness: 'no',
        postopOpioidsExpected: 'no'
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  },
  {
    id: 'APF-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: 'yes',
        nonSmoker: 'yes',
        historyPonvOrMotionSickness: 'yes',
        postopOpioidsExpected: 'yes'
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  }
];
