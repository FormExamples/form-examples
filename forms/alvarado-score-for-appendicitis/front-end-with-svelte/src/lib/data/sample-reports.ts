import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ALV-2026-0001',
    patientIdentifier: 'SUR-9401',
    patientName: 'Chloe Baker',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-probability',
    flagCount: 0
  },
  {
    id: 'ALV-2026-0002',
    patientIdentifier: 'SUR-9402',
    patientName: 'Jack Turner',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'equivocal',
    flagCount: 0
  },
  {
    id: 'ALV-2026-0003',
    patientIdentifier: 'SUR-9403',
    patientName: 'Amira Hassan',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'high-probability',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ALV-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: 'no',
        anorexia: 'no',
        nauseaOrVomiting: 'no'
      },
      signs: {
        rlqTenderness: 'no',
        reboundTenderness: 'no',
        elevatedTemperature: 'no'
      },
      labs: {
        leukocytosis: 'no',
        leftShift: 'no'
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  },
  {
    id: 'ALV-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: 'yes',
        anorexia: 'yes',
        nauseaOrVomiting: 'yes'
      },
      signs: {
        rlqTenderness: 'yes',
        reboundTenderness: 'no',
        elevatedTemperature: 'no'
      },
      labs: {
        leukocytosis: 'no',
        leftShift: 'no'
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  },
  {
    id: 'ALV-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: 'yes',
        anorexia: 'yes',
        nauseaOrVomiting: 'yes'
      },
      signs: {
        rlqTenderness: 'yes',
        reboundTenderness: 'yes',
        elevatedTemperature: 'yes'
      },
      labs: {
        leukocytosis: 'yes',
        leftShift: 'yes'
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  }
];
