import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MEOWS-2026-0001',
    patientIdentifier: 'NHS-4401',
    patientName: 'Aisha Khan',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'routine',
    flagCount: 0
  },
  {
    id: 'MEOWS-2026-0002',
    patientIdentifier: 'NHS-4402',
    patientName: 'Hannah Clarke',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'repeat-observations',
    flagCount: 1
  },
  {
    id: 'MEOWS-2026-0003',
    patientIdentifier: 'NHS-4403',
    patientName: 'Priya Nair',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'urgent-review',
    flagCount: 2
  },
  {
    id: 'MEOWS-2026-0004',
    patientIdentifier: 'NHS-4404',
    patientName: 'Elena Rossi',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'emergency',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MEOWS-2026-0001',
    data: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 16,
        oxygenSaturation: 99,
        temperatureC: 36.7,
        heartRate: 82,
        systolicBp: 118,
        diastolicBp: 74
      },
      neuro: {
        neuroResponse: 'alert'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    id: 'MEOWS-2026-0002',
    data: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 16,
        oxygenSaturation: 99,
        temperatureC: 36.7,
        heartRate: 108,
        systolicBp: 118,
        diastolicBp: 74
      },
      neuro: {
        neuroResponse: 'alert'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    id: 'MEOWS-2026-0003',
    data: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 22,
        oxygenSaturation: 99,
        temperatureC: 37.6,
        heartRate: 82,
        systolicBp: 154,
        diastolicBp: 94
      },
      neuro: {
        neuroResponse: 'voice'
      },
      obstetric: {
        proteinuria: '2-plus-or-more',
        painScore: '2-3-severe',
        lochiaAbnormal: 'yes',
        looksUnwell: 'yes'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    id: 'MEOWS-2026-0004',
    data: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 16,
        oxygenSaturation: 99,
        temperatureC: 36.7,
        heartRate: 82,
        systolicBp: 168,
        diastolicBp: 108
      },
      neuro: {
        neuroResponse: 'alert'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  }
];
