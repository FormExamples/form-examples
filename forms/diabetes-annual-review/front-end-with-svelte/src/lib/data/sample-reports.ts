import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'DMR-2026-0001',
    patientIdentifier: 'NHS-7201',
    patientName: 'Peter Shaw',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'on-target',
    flagCount: 0
  },
  {
    id: 'DMR-2026-0002',
    patientIdentifier: 'NHS-7202',
    patientName: 'Sunita Kaur',
    assessedDate: '2026-08-22',
    score: 4,
    riskBand: 'needs-intensification',
    flagCount: 1
  },
  {
    id: 'DMR-2026-0003',
    patientIdentifier: 'NHS-7203',
    patientName: 'David Owen',
    assessedDate: '2026-08-22',
    score: 10,
    riskBand: 'high-risk-urgent-review',
    flagCount: 3
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'DMR-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: 'at-target',
        severeHypoglycaemia: 'no'
      },
      cardiorenal: {
        bpControlled: 'yes',
        albuminuriaPresent: 'no'
      },
      screening: {
        footRiskStatus: 'low',
        retinalScreeningCurrent: 'yes',
        lipidsAndStatinReviewed: 'yes'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    id: 'DMR-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: '59-75',
        severeHypoglycaemia: 'no'
      },
      cardiorenal: {
        bpControlled: 'no',
        albuminuriaPresent: 'no'
      },
      screening: {
        footRiskStatus: 'high-moderate',
        retinalScreeningCurrent: 'yes',
        lipidsAndStatinReviewed: 'yes'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  },
  {
    id: 'DMR-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr K. Mensah',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'NHS-7201'
      },
      glycaemia: {
        hba1cBand: 'over-75',
        severeHypoglycaemia: 'yes'
      },
      cardiorenal: {
        bpControlled: 'no',
        albuminuriaPresent: 'yes'
      },
      screening: {
        footRiskStatus: 'active-ulcer',
        retinalScreeningCurrent: 'no',
        lipidsAndStatinReviewed: 'no'
      },
      note: {
        clinicalNotes: 'All 8 care processes completed.'
      }
    }
  }
];
