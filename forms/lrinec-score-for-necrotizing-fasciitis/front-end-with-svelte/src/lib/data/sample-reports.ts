import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'LRN-2026-0001',
    patientIdentifier: 'SUR-4201',
    patientName: 'Alan Hughes',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'low-lrinec-does-not-exclude',
    flagCount: 0
  },
  {
    id: 'LRN-2026-0002',
    patientIdentifier: 'SUR-4202',
    patientName: 'Wendy Price',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'intermediate-risk-surgical-review',
    flagCount: 1
  },
  {
    id: 'LRN-2026-0003',
    patientIdentifier: 'SUR-4203',
    patientName: 'Frank Dunn',
    assessedDate: '2026-08-22',
    score: 13,
    riskBand: 'high-risk-urgent-debridement',
    flagCount: 2
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'LRN-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: 'under-150',
        wbcLevel: 'under-15',
        hbLevel: 'over-13-5',
        sodiumLevel: '135-or-more',
        creatinineLevel: '141-or-less',
        glucoseLevel: '10-or-less',
        painOutOfProportion: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  },
  {
    id: 'LRN-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: '150-or-more',
        wbcLevel: '15-to-25',
        hbLevel: '11-to-13-5',
        sodiumLevel: '135-or-more',
        creatinineLevel: '141-or-less',
        glucoseLevel: '10-or-less',
        painOutOfProportion: 'no'
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  },
  {
    id: 'LRN-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency'
      },
      identification: {
        patientIdentifier: 'SUR-4201'
      },
      lab: {
        crpLevel: '150-or-more',
        wbcLevel: 'over-25',
        hbLevel: 'under-11',
        sodiumLevel: 'under-135',
        creatinineLevel: 'over-141',
        glucoseLevel: 'over-10',
        painOutOfProportion: 'yes'
      },
      note: {
        clinicalNotes: 'Uncomplicated cellulitis; marked border for serial monitoring.'
      }
    }
  }
];
