import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CCI-2026-0001',
    patientIdentifier: 'CCI-3601',
    patientName: 'Owen Baker',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-comorbidity',
    flagCount: 0
  },
  {
    id: 'CCI-2026-0002',
    patientIdentifier: 'CCI-3602',
    patientName: 'Jean Clark',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'moderate-high-comorbidity',
    flagCount: 0
  },
  {
    id: 'CCI-2026-0003',
    patientIdentifier: 'CCI-3603',
    patientName: 'Gordon West',
    assessedDate: '2026-08-22',
    score: 14,
    riskBand: 'very-high-comorbidity',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CCI-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: 'under-50',
        miOrChfOrPvd: '0',
        cvaDementiaCopd: '0',
        diabetesTier: 'none',
        liverTier: 'none',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'none',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    id: 'CCI-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '50-59',
        miOrChfOrPvd: '0',
        cvaDementiaCopd: '0',
        diabetesTier: 'uncomplicated',
        liverTier: 'none',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'none',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  },
  {
    id: 'CCI-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr L. Meyer',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'inpatient'
      },
      identification: {
        patientIdentifier: 'CCI-3601'
      },
      cci: {
        ageBand: '60-69',
        miOrChfOrPvd: '1',
        cvaDementiaCopd: '1',
        diabetesTier: 'none',
        liverTier: 'none',
        renalDisease: 'no',
        hemiplegia: 'no',
        malignancyTier: 'none',
        aids: 'no'
      },
      note: {
        clinicalNotes: 'No significant comorbidities.'
      }
    }
  }
];
