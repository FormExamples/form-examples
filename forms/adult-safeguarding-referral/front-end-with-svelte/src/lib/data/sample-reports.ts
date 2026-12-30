import type { AssessmentData, AssessmentRow } from '#lib/engine/types.js';

export const sampleAssessmentRows: AssessmentRow[] = [
  {
    id: 'ASG-2026-0001',
    patientIdentifier: 'NHS-6601',
    patientName: 'Doris Bennett',
    assessedDate: '2026-08-22',
    score: 3,
    riskBand: 'section-42-referral',
    flagCount: 0
  },
  {
    id: 'ASG-2026-0002',
    patientIdentifier: 'NHS-6602',
    patientName: 'George Reid',
    assessedDate: '2026-08-22',
    score: 6,
    riskBand: 'immediate-emergency',
    flagCount: 3
  },
  {
    id: 'ASG-2026-0003',
    patientIdentifier: 'NHS-6603',
    patientName: 'Nadia Ali',
    assessedDate: '2026-08-22',
    score: 1,
    riskBand: 'early-help-and-support',
    flagCount: 0
  }
];

export const sampleAssessments: { id: string; data: AssessmentData }[] = [
  {
    id: 'ASG-2026-0001',
    data: {
      context: {
        clinicianName: 'S. Davies (Social Worker)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'community'
      },
      identification: {
        patientIdentifier: 'NHS-6601'
      },
      s42: {
        hasCareNeeds: 'no',
        experiencingAbuseOrNeglect: 'no',
        unableToProtectSelf: 'no',
        abuseType: ''
      },
      risk: {
        immediateDanger: 'no',
        suspectedCrime: 'no',
        othersAtRisk: 'no',
        coercionOrDuress: 'no'
      },
      msp: {
        adultConsentGiven: 'yes',
        desiredOutcome: 'Stop unauthorized bank withdrawals and appoint advocate.'
      },
      note: {
        clinicalNotes: 'Concerns raised during routine home visit.'
      }
    }
  },
  {
    id: 'ASG-2026-0002',
    data: {
      context: {
        clinicianName: 'S. Davies (Social Worker)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'community'
      },
      identification: {
        patientIdentifier: 'NHS-6601'
      },
      s42: {
        hasCareNeeds: 'yes',
        experiencingAbuseOrNeglect: 'no',
        unableToProtectSelf: 'no',
        abuseType: ''
      },
      risk: {
        immediateDanger: 'no',
        suspectedCrime: 'no',
        othersAtRisk: 'no',
        coercionOrDuress: 'no'
      },
      msp: {
        adultConsentGiven: 'yes',
        desiredOutcome: 'Stop unauthorized bank withdrawals and appoint advocate.'
      },
      note: {
        clinicalNotes: 'Concerns raised during routine home visit.'
      }
    }
  },
  {
    id: 'ASG-2026-0003',
    data: {
      context: {
        clinicianName: 'S. Davies (Social Worker)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'community'
      },
      identification: {
        patientIdentifier: 'NHS-6601'
      },
      s42: {
        hasCareNeeds: 'yes',
        experiencingAbuseOrNeglect: 'yes',
        unableToProtectSelf: 'yes',
        abuseType: 'financial'
      },
      risk: {
        immediateDanger: 'no',
        suspectedCrime: 'no',
        othersAtRisk: 'no',
        coercionOrDuress: 'no'
      },
      msp: {
        adultConsentGiven: 'yes',
        desiredOutcome: 'Stop unauthorized bank withdrawals and appoint advocate.'
      },
      note: {
        clinicalNotes: 'Concerns raised during routine home visit.'
      }
    }
  }
];
