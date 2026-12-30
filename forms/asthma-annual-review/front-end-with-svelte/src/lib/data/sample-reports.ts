import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'AST-2026-0001',
    patientIdentifier: 'NHS-7101',
    patientName: 'Claire Wood',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'well-controlled',
    flagCount: 0
  },
  {
    id: 'AST-2026-0002',
    patientIdentifier: 'NHS-7102',
    patientName: 'Liam Walsh',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'partially-controlled',
    flagCount: 1
  },
  {
    id: 'AST-2026-0003',
    patientIdentifier: 'NHS-7103',
    patientName: 'Zara Ahmed',
    assessedDate: '2026-08-22',
    score: 8,
    riskBand: 'high-risk-uncontrolled',
    flagCount: 3
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'AST-2026-0001',
    data: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: 'no',
        rcpDaytimeSymptoms: 'no',
        rcpActivityInterference: 'no'
      },
      risk: {
        sabaOveruse: 'no',
        oralSteroidCourses: 'none',
        edOrHospitalAdmission: 'no'
      },
      care: {
        inhalerTechniqueSatisfactory: 'yes',
        actionPlanCurrent: 'yes'
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  },
  {
    id: 'AST-2026-0002',
    data: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: 'no',
        rcpDaytimeSymptoms: 'yes',
        rcpActivityInterference: 'no'
      },
      risk: {
        sabaOveruse: 'no',
        oralSteroidCourses: 'one',
        edOrHospitalAdmission: 'no'
      },
      care: {
        inhalerTechniqueSatisfactory: 'no',
        actionPlanCurrent: 'no'
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  },
  {
    id: 'AST-2026-0003',
    data: {
      context: {
        clinicianName: 'Nurse R. Green',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7101'
      },
      control: {
        rcpDifficultySleeping: 'yes',
        rcpDaytimeSymptoms: 'yes',
        rcpActivityInterference: 'yes'
      },
      risk: {
        sabaOveruse: 'yes',
        oralSteroidCourses: 'two-or-more',
        edOrHospitalAdmission: 'yes'
      },
      care: {
        inhalerTechniqueSatisfactory: 'no',
        actionPlanCurrent: 'no'
      },
      note: {
        clinicalNotes: 'Stable on low-dose MART.'
      }
    }
  }
];
