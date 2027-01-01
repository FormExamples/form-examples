import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'MFS-2026-0001',
    patientIdentifier: 'FAL-5801',
    patientName: 'Grace Scott',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-fall-risk',
    flagCount: 0
  },
  {
    id: 'MFS-2026-0002',
    patientIdentifier: 'FAL-5802',
    patientName: 'Eric Morris',
    assessedDate: '2026-08-22',
    score: 40,
    riskBand: 'moderate-fall-risk',
    flagCount: 0
  },
  {
    id: 'MFS-2026-0003',
    patientIdentifier: 'FAL-5803',
    patientName: 'Jean Parker',
    assessedDate: '2026-08-22',
    score: 125,
    riskBand: 'high-fall-risk',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'MFS-2026-0001',
    data: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '0',
        secondaryDiagnosis: '0',
        ambulatoryAid: '0',
        ivOrHeparinLock: '0',
        gait: '0',
        mentalStatus: '0'
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  },
  {
    id: 'MFS-2026-0002',
    data: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '0',
        secondaryDiagnosis: '15',
        ambulatoryAid: '15',
        ivOrHeparinLock: '0',
        gait: '10',
        mentalStatus: '0'
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  },
  {
    id: 'MFS-2026-0003',
    data: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '25',
        secondaryDiagnosis: '15',
        ambulatoryAid: '30',
        ivOrHeparinLock: '20',
        gait: '20',
        mentalStatus: '15'
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  }
];
