import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ABC-2026-0001',
    patientIdentifier: 'TIA-8201',
    patientName: 'Emma Wright',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-risk',
    flagCount: 0
  },
  {
    id: 'ABC-2026-0002',
    patientIdentifier: 'TIA-8202',
    patientName: 'Frank Hughes',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'moderate-risk',
    flagCount: 1
  },
  {
    id: 'ABC-2026-0003',
    patientIdentifier: 'TIA-8203',
    patientName: 'Irene Novak',
    assessedDate: '2026-08-22',
    score: 7,
    riskBand: 'high-risk',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ABC-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: 'no',
        bpElevated: 'no',
        clinicalFeatures: 'other-symptoms',
        symptomDuration: 'under-10-min',
        diabetesPresent: 'no'
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  },
  {
    id: 'ABC-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: 'yes',
        bpElevated: 'yes',
        clinicalFeatures: 'speech-without-weakness',
        symptomDuration: '10-to-59-min',
        diabetesPresent: 'no'
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  },
  {
    id: 'ABC-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr L. Chen',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'TIA-8201'
      },
      abcd2: {
        age60OrOlder: 'yes',
        bpElevated: 'yes',
        clinicalFeatures: 'unilateral-weakness',
        symptomDuration: '60-min-or-more',
        diabetesPresent: 'yes'
      },
      note: {
        clinicalNotes: 'Transient sensory symptoms, now fully resolved.'
      }
    }
  }
];
