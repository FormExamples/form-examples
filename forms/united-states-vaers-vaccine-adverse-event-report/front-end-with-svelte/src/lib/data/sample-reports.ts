import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'VAE-2026-0001',
    patientIdentifier: 'VAX-6401',
    patientName: 'Amy Brooks',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'non-serious-local-reaction',
    flagCount: 0
  },
  {
    id: 'VAE-2026-0002',
    patientIdentifier: 'VAX-6402',
    patientName: 'Sam Evans',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'standard-vaers-report',
    flagCount: 0
  },
  {
    id: 'VAE-2026-0003',
    patientIdentifier: 'VAX-6403',
    patientName: 'Rita Fox',
    assessedDate: '2026-08-22',
    score: 12,
    riskBand: 'mandatory-urgent-vaers-report',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'VAE-2026-0001',
    data: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'no',
        hospitalizationOrDisability: 'no',
        erOrDoctorVisit: 'no',
        reportableTableEvent: 'no',
        vaccineLotRecorded: 'yes'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    id: 'VAE-2026-0002',
    data: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'no',
        hospitalizationOrDisability: 'no',
        erOrDoctorVisit: 'yes',
        reportableTableEvent: 'no',
        vaccineLotRecorded: 'yes'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  },
  {
    id: 'VAE-2026-0003',
    data: {
      context: {
        clinicianName: 'Pharm D. Chen',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'vaccination-clinic'
      },
      identification: {
        patientIdentifier: 'VAX-6401'
      },
      vaers: {
        lifeThreateningOrDeath: 'yes',
        hospitalizationOrDisability: 'yes',
        erOrDoctorVisit: 'yes',
        reportableTableEvent: 'no',
        vaccineLotRecorded: 'no'
      },
      note: {
        clinicalNotes: 'Mild deltoid soreness resolving within 24 hours; lot #EL3248.'
      }
    }
  }
];
