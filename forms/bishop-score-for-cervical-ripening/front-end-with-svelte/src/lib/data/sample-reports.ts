import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BSH-2026-0001',
    patientIdentifier: 'OBS-2301',
    patientName: 'Sophie Hunt',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'unfavourable-ripening-needed',
    flagCount: 1
  },
  {
    id: 'BSH-2026-0002',
    patientIdentifier: 'OBS-2302',
    patientName: 'Emily Hart',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'unfavourable-ripening-needed',
    flagCount: 1
  },
  {
    id: 'BSH-2026-0003',
    patientIdentifier: 'OBS-2303',
    patientName: 'Amina Patel',
    assessedDate: '2026-08-22',
    score: 13,
    riskBand: 'favourable-for-induction',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BSH-2026-0001',
    data: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '0',
        effacement: '0',
        station: '0',
        consistency: '0',
        position: '0'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    id: 'BSH-2026-0002',
    data: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '1',
        effacement: '1',
        station: '1',
        consistency: '1',
        position: '1'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  },
  {
    id: 'BSH-2026-0003',
    data: {
      context: {
        clinicianName: 'Midwife S. Reed',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'labour-ward'
      },
      identification: {
        patientIdentifier: 'OBS-2301'
      },
      bishop: {
        dilation: '2',
        effacement: '1',
        station: '1',
        consistency: '1',
        position: '1'
      },
      note: {
        clinicalNotes: '41+3 weeks gestation for induction of labour.'
      }
    }
  }
];
