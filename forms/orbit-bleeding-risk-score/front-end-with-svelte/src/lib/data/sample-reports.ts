import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ORB-2026-0001',
    patientIdentifier: 'AF-3701',
    patientName: 'Peter Shaw',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-bleeding-risk',
    flagCount: 0
  },
  {
    id: 'ORB-2026-0002',
    patientIdentifier: 'AF-3702',
    patientName: 'Carol White',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'medium-bleeding-risk',
    flagCount: 0
  },
  {
    id: 'ORB-2026-0003',
    patientIdentifier: 'AF-3703',
    patientName: 'Brian Stone',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'high-bleeding-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ORB-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: 'no',
        reducedHbAnaemia: 'no',
        bleedingHistory: 'no',
        insufficientKidney: 'no',
        antiplateletTherapy: 'no'
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  },
  {
    id: 'ORB-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: 'yes',
        reducedHbAnaemia: 'yes',
        bleedingHistory: 'no',
        insufficientKidney: 'no',
        antiplateletTherapy: 'no'
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  },
  {
    id: 'ORB-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr F. Ahmed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'cardiology'
      },
      identification: {
        patientIdentifier: 'AF-3701'
      },
      orbit: {
        olderAge75: 'yes',
        reducedHbAnaemia: 'yes',
        bleedingHistory: 'yes',
        insufficientKidney: 'yes',
        antiplateletTherapy: 'yes'
      },
      note: {
        clinicalNotes: 'New non-valvular AF, initiating DOAC.'
      }
    }
  }
];
