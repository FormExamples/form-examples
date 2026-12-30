import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'WCR-2026-0001',
    patientIdentifier: 'PED-5101',
    patientName: 'Oliver Reed',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'mild-croup',
    flagCount: 0
  },
  {
    id: 'WCR-2026-0002',
    patientIdentifier: 'PED-5102',
    patientName: 'Mia Stone',
    assessedDate: '2026-08-22',
    score: 5,
    riskBand: 'moderate-croup',
    flagCount: 0
  },
  {
    id: 'WCR-2026-0003',
    patientIdentifier: 'PED-5103',
    patientName: 'Noah Patel',
    assessedDate: '2026-08-22',
    score: 17,
    riskBand: 'impending-respiratory-failure',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'WCR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '1',
        retractions: '1',
        airEntry: '0',
        cyanosis: '0',
        consciousness: '0'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  },
  {
    id: 'WCR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '2',
        retractions: '2',
        airEntry: '1',
        cyanosis: '0',
        consciousness: '0'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  },
  {
    id: 'WCR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr L. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T22:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5101'
      },
      croup: {
        stridor: '2',
        retractions: '3',
        airEntry: '1',
        cyanosis: '4',
        consciousness: '0'
      },
      note: {
        clinicalNotes: 'Barking cough, stridor only when crying.'
      }
    }
  }
];
