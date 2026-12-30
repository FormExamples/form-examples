import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CIW-2026-0001',
    patientIdentifier: 'AW-1101',
    patientName: 'Paul Murphy',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'absent-or-mild',
    flagCount: 0
  },
  {
    id: 'CIW-2026-0002',
    patientIdentifier: 'AW-1102',
    patientName: 'Kevin Walsh',
    assessedDate: '2026-08-22',
    score: 15,
    riskBand: 'moderate-withdrawal',
    flagCount: 0
  },
  {
    id: 'CIW-2026-0003',
    patientIdentifier: 'AW-1103',
    patientName: 'Alan Scott',
    assessedDate: '2026-08-22',
    score: 67,
    riskBand: 'severe-withdrawal',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CIW-2026-0001',
    data: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '0',
        tremor: '0',
        paroxysmalSweats: '0',
        anxiety: '0',
        agitation: '0',
        tactileDisturbances: '0',
        auditoryDisturbances: '0',
        visualDisturbances: '0',
        headache: '0',
        orientation: '0'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    id: 'CIW-2026-0002',
    data: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '0',
        tremor: '4',
        paroxysmalSweats: '0',
        anxiety: '4',
        agitation: '4',
        tactileDisturbances: '0',
        auditoryDisturbances: '0',
        visualDisturbances: '0',
        headache: '0',
        orientation: '3'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  },
  {
    id: 'CIW-2026-0003',
    data: {
      context: {
        clinicianName: 'Nurse J. Morgan',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'acute-medical-unit'
      },
      identification: {
        patientIdentifier: 'AW-1101'
      },
      ciwa: {
        nauseaVomiting: '2',
        tremor: '2',
        paroxysmalSweats: '2',
        anxiety: '2',
        agitation: '2',
        tactileDisturbances: '2',
        auditoryDisturbances: '2',
        visualDisturbances: '2',
        headache: '2',
        orientation: '1'
      },
      note: {
        clinicalNotes: 'Calm and oriented.'
      }
    }
  }
];
