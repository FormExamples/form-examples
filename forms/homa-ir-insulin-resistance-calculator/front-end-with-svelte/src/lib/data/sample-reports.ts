import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'HOM-2026-0001',
    patientIdentifier: 'HOM-8501',
    patientName: 'Chloe Bell',
    assessedDate: '2026-08-22',
    score: 1.28,
    riskBand: 'normal-insulin-sensitivity',
    flagCount: 0
  },
  {
    id: 'HOM-2026-0002',
    patientIdentifier: 'HOM-8502',
    patientName: 'Liam Moss',
    assessedDate: '2026-08-22',
    score: 2.44,
    riskBand: 'early-insulin-resistance',
    flagCount: 0
  },
  {
    id: 'HOM-2026-0003',
    patientIdentifier: 'HOM-8503',
    patientName: 'Keith Shaw',
    assessedDate: '2026-08-22',
    score: 5.33,
    riskBand: 'significant-insulin-resistance',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'HOM-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 4.8,
        fastingInsulinMuL: 6.0,
        fastingConfirmed: 'yes'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  },
  {
    id: 'HOM-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 5.5,
        fastingInsulinMuL: 10.0,
        fastingConfirmed: 'yes'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  },
  {
    id: 'HOM-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr M. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'endocrinology'
      },
      identification: {
        patientIdentifier: 'HOM-8501'
      },
      metabolic: {
        fastingGlucoseMmolL: 6.0,
        fastingInsulinMuL: 20.0,
        fastingConfirmed: 'yes'
      },
      note: {
        clinicalNotes: 'Normal fasting metabolic profile.'
      }
    }
  }
];
