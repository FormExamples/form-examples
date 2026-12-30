import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ASR-2026-0001',
    patientIdentifier: 'ADH-4801',
    patientName: 'Liam Scott',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'unlikely-adult-adhd',
    flagCount: 0
  },
  {
    id: 'ASR-2026-0002',
    patientIdentifier: 'ADH-4802',
    patientName: 'Zoe Hall',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'borderline-adhd-screen',
    flagCount: 0
  },
  {
    id: 'ASR-2026-0003',
    patientIdentifier: 'ADH-4803',
    patientName: 'Alex Turner',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'highly-consistent-with-adhd',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ASR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'never',
        a2Organization: 'never',
        a3Appointments: 'never',
        a4AvoidThoughtTasks: 'never',
        a5Fidget: 'never',
        a6OverlyActive: 'never',
        partBShadedCount: '0-to-3'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  },
  {
    id: 'ASR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'sometimes',
        a2Organization: 'sometimes',
        a3Appointments: 'sometimes',
        a4AvoidThoughtTasks: 'rarely',
        a5Fidget: 'rarely',
        a6OverlyActive: 'rarely',
        partBShadedCount: '4-to-7'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  },
  {
    id: 'ASR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr P. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'ADH-4801'
      },
      asrs: {
        a1WrapUpDetails: 'often',
        a2Organization: 'often',
        a3Appointments: 'often',
        a4AvoidThoughtTasks: 'often',
        a5Fidget: 'often',
        a6OverlyActive: 'often',
        partBShadedCount: '8-to-12'
      },
      note: {
        clinicalNotes: 'Negative Part A adult ADHD screen.'
      }
    }
  }
];
