import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'PEC-2026-0001',
    patientIdentifier: 'PED-9201',
    patientName: 'Mia Patel',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'very-low-risk-no-ct',
    flagCount: 0
  },
  {
    id: 'PEC-2026-0002',
    patientIdentifier: 'PED-9202',
    patientName: 'Noah Brown',
    assessedDate: '2026-08-22',
    score: 2,
    riskBand: 'intermediate-obs-or-ct',
    flagCount: 1
  },
  {
    id: 'PEC-2026-0003',
    patientIdentifier: 'PED-9203',
    patientName: 'Leo Davis',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'high-risk-ct-recommended',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'PEC-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: 'no',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'no',
        locFiveSecOrMore: 'no',
        severeMechanism: 'no',
        notActingNormallyPerParent: 'no',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  },
  {
    id: 'PEC-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: 'no',
        palpableSkullFracture: 'no',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'yes',
        locFiveSecOrMore: 'yes',
        severeMechanism: 'yes',
        notActingNormallyPerParent: 'yes',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  },
  {
    id: 'PEC-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr K. Osei',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-9201',
        ageGroup: 'under-2'
      },
      highRisk: {
        gcsUnder15OrAms: 'yes',
        palpableSkullFracture: 'yes',
        basilarSkullFractureSign: ''
      },
      intermediate: {
        nonFrontalHaematoma: 'no',
        locFiveSecOrMore: 'no',
        severeMechanism: 'no',
        notActingNormallyPerParent: 'no',
        anyLoc: '',
        historyOfVomiting: '',
        severeHeadache: ''
      },
      note: {
        clinicalNotes: '14-month-old fell off low sofa, crying briefly, now playful.'
      }
    }
  }
];
