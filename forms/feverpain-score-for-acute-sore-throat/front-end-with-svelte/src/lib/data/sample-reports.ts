import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FVP-2026-0001',
    patientIdentifier: 'ENT-4101',
    patientName: 'Megan Price',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-likelihood-no-antibiotic',
    flagCount: 0
  },
  {
    id: 'FVP-2026-0002',
    patientIdentifier: 'ENT-4102',
    patientName: 'Sam Taylor',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'intermediate-backup-antibiotic',
    flagCount: 0
  },
  {
    id: 'FVP-2026-0003',
    patientIdentifier: 'ENT-4103',
    patientName: 'Nadia Khan',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'high-likelihood-immediate-or-backup-abx',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FVP-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: 'no',
        purulence: 'no',
        attendRapidly: 'no',
        inflamedTonsils: 'no',
        noCoughOrCoryza: 'no'
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  },
  {
    id: 'FVP-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: 'yes',
        purulence: 'no',
        attendRapidly: 'yes',
        inflamedTonsils: 'no',
        noCoughOrCoryza: 'yes'
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  },
  {
    id: 'FVP-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm K. Ali',
        clinicianRole: 'pharmacist',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'community-pharmacy'
      },
      identification: {
        patientIdentifier: 'ENT-4101'
      },
      fp: {
        feverPast24h: 'yes',
        purulence: 'yes',
        attendRapidly: 'yes',
        inflamedTonsils: 'yes',
        noCoughOrCoryza: 'yes'
      },
      note: {
        clinicalNotes: 'Mild viral sore throat with coryza.'
      }
    }
  }
];
