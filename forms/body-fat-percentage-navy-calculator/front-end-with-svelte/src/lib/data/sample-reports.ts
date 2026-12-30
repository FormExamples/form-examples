import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'NVY-2026-0001',
    patientIdentifier: 'BFP-8701',
    patientName: 'Alex Ford',
    assessedDate: '2026-08-22',
    score: 14.5,
    riskBand: 'healthy-fitness-range',
    flagCount: 0
  },
  {
    id: 'NVY-2026-0002',
    patientIdentifier: 'BFP-8702',
    patientName: 'Maya Bell',
    assessedDate: '2026-08-22',
    score: 34.8,
    riskBand: 'elevated-body-fat-obesity-range',
    flagCount: 0
  },
  {
    id: 'NVY-2026-0003',
    patientIdentifier: 'BFP-8703',
    patientName: 'Zoe Hall',
    assessedDate: '2026-08-22',
    score: 10.6,
    riskBand: 'below-essential-fat-floor',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'NVY-2026-0001',
    data: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: 'male',
        heightCm: 178,
        neckCm: 38,
        waistCm: 84,
        hipCm: 96
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  },
  {
    id: 'NVY-2026-0002',
    data: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: 'female',
        heightCm: 164,
        neckCm: 34,
        waistCm: 92,
        hipCm: 108
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  },
  {
    id: 'NVY-2026-0003',
    data: {
      context: {
        clinicianName: 'PT M. Davies',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'sports-medicine'
      },
      identification: {
        patientIdentifier: 'BFP-8701'
      },
      body: {
        sex: 'female',
        heightCm: 172,
        neckCm: 34,
        waistCm: 60,
        hipCm: 82
      },
      note: {
        clinicalNotes: 'Athletic fitness assessment.'
      }
    }
  }
];
