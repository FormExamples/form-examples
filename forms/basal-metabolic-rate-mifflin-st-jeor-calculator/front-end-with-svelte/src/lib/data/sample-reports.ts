import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'BMR-2026-0001',
    patientIdentifier: 'NUT-8201',
    patientName: 'Tom Ford',
    assessedDate: '2026-08-22',
    score: 2517,
    riskBand: 'standard-energy-requirement',
    flagCount: 0
  },
  {
    id: 'BMR-2026-0002',
    patientIdentifier: 'NUT-8202',
    patientName: 'Mabel Shaw',
    assessedDate: '2026-08-22',
    score: 1331,
    riskBand: 'low-energy-requirement',
    flagCount: 1
  },
  {
    id: 'BMR-2026-0003',
    patientIdentifier: 'NUT-8203',
    patientName: 'Alex Bell',
    assessedDate: '2026-08-22',
    score: 3349,
    riskBand: 'high-energy-requirement',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'BMR-2026-0001',
    data: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: 35,
        weightKg: 70,
        heightCm: 175,
        sex: 'male',
        activityLevel: 'moderately-active'
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  },
  {
    id: 'BMR-2026-0002',
    data: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: 72,
        weightKg: 45,
        heightCm: 165,
        sex: 'female',
        activityLevel: 'sedentary'
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  },
  {
    id: 'BMR-2026-0003',
    data: {
      context: {
        clinicianName: 'RD H. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'dietetics'
      },
      identification: {
        patientIdentifier: 'NUT-8201'
      },
      nutrition: {
        ageYears: 26,
        weightKg: 82,
        heightCm: 185,
        sex: 'male',
        activityLevel: 'very-active'
      },
      note: {
        clinicalNotes: 'Weight maintenance nutrition consult.'
      }
    }
  }
];
