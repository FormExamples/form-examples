import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'FML-2026-0001',
    patientIdentifier: 'EMP-5101',
    patientName: 'Carlos Rivera',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'certified-serious-condition',
    flagCount: 0
  },
  {
    id: 'FML-2026-0002',
    patientIdentifier: 'EMP-5102',
    patientName: 'Rachel Kim',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'not-qualifying-condition',
    flagCount: 0
  },
  {
    id: 'FML-2026-0003',
    patientIdentifier: 'EMP-5103',
    patientName: 'David Morales',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'incomplete-unsigned',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'FML-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: 'yes',
        incapacityPlusTreatment: 'yes',
        pregnancyOrPrenatal: 'no',
        chronicCondition: 'no',
        permanentOrMultipleTreatments: 'no'
      },
      work: {
        unableEssentialFunctions: 'yes',
        leaveScheduleType: 'continuous',
        providerSigned: 'yes',
        ginaGeneticInfoExcluded: 'yes'
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  },
  {
    id: 'FML-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: 'no',
        incapacityPlusTreatment: 'no',
        pregnancyOrPrenatal: 'no',
        chronicCondition: 'no',
        permanentOrMultipleTreatments: 'no'
      },
      work: {
        unableEssentialFunctions: 'no',
        leaveScheduleType: 'none',
        providerSigned: 'yes',
        ginaGeneticInfoExcluded: 'yes'
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  },
  {
    id: 'FML-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr M. Alvarez MD',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'outpatient-clinic'
      },
      identification: {
        patientIdentifier: 'EMP-5101'
      },
      medical: {
        inpatientCare: 'no',
        incapacityPlusTreatment: 'no',
        pregnancyOrPrenatal: 'yes',
        chronicCondition: 'yes',
        permanentOrMultipleTreatments: 'yes'
      },
      work: {
        unableEssentialFunctions: 'yes',
        leaveScheduleType: 'intermittent',
        providerSigned: 'no',
        ginaGeneticInfoExcluded: 'no'
      },
      note: {
        clinicalNotes: 'Post-surgical recovery requiring 4 weeks continuous leave.'
      }
    }
  }
];
