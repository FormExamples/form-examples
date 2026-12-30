import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'CCH-2026-0001',
    patientIdentifier: 'ED-9101',
    patientName: 'Ben Taylor',
    assessedDate: '2026-08-22',
    score: 0,
    riskBand: 'no-ct-indicated',
    flagCount: 0
  },
  {
    id: 'CCH-2026-0002',
    patientIdentifier: 'ED-9102',
    patientName: 'Lucy Morgan',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'medium-risk-ct-indicated',
    flagCount: 1
  },
  {
    id: 'CCH-2026-0003',
    patientIdentifier: 'ED-9103',
    patientName: 'Harold Grant',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'high-risk-ct-urgent',
    flagCount: 1
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'CCH-2026-0001',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: 'no',
        openOrDepressedSkullFracture: 'no',
        basalSkullFractureSign: 'no',
        vomitingTwoOrMore: 'no',
        age65OrOlder: 'no'
      },
      mediumRisk: {
        retrogradeAmnesia30Min: 'no',
        dangerousMechanism: 'no'
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  },
  {
    id: 'CCH-2026-0002',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: 'no',
        openOrDepressedSkullFracture: 'no',
        basalSkullFractureSign: 'no',
        vomitingTwoOrMore: 'no',
        age65OrOlder: 'no'
      },
      mediumRisk: {
        retrogradeAmnesia30Min: 'yes',
        dangerousMechanism: 'yes'
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  },
  {
    id: 'CCH-2026-0003',
    data: {
      context: {
        clinicianName: 'Dr S. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T16:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-9101'
      },
      highRisk: {
        gcsUnder15At2h: 'yes',
        openOrDepressedSkullFracture: 'yes',
        basalSkullFractureSign: 'yes',
        vomitingTwoOrMore: 'yes',
        age65OrOlder: 'yes'
      },
      mediumRisk: {
        retrogradeAmnesia30Min: 'no',
        dangerousMechanism: 'no'
      },
      note: {
        clinicalNotes: 'Minor head injury with brief LOC, GCS 15 throughout, not anticoagulated.'
      }
    }
  }
];
