import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CPO-2026-0001',
    patientIdentifier: 'ICU-1401',
    patientName: 'Martin Hughes',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-significant-pain',
    flagCount: 0
  },
  {
    id: 'CPO-2026-0002',
    patientIdentifier: 'ICU-1402',
    patientName: 'Susan Knight',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'significant-pain',
    flagCount: 1
  },
  {
    id: 'CPO-2026-0003',
    patientIdentifier: 'ICU-1403',
    patientName: 'Derek Stone',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'severe-pain',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CPO-2026-0001',
    data: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '0',
        bodyMovements: '0',
        muscleTension: '0',
        ventilatorOrVocalization: '0'
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  },
  {
    id: 'CPO-2026-0002',
    data: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '1',
        bodyMovements: '1',
        muscleTension: '1',
        ventilatorOrVocalization: '1'
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  },
  {
    id: 'CPO-2026-0003',
    data: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '2',
        bodyMovements: '2',
        muscleTension: '2',
        ventilatorOrVocalization: '2'
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  }
];
