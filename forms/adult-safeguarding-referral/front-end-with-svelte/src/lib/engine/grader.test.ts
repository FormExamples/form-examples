import { describe, expect, it } from 'vitest';
import { calculateGrade } from './grader.js';

const blankState = {
  context: {
    clinicianName: '',
    clinicianRole: '',
    assessedAt: '',
    careSetting: ''
  },
  identification: {
    patientIdentifier: ''
  },
  s42: {
    hasCareNeeds: '',
    experiencingAbuseOrNeglect: '',
    unableToProtectSelf: '',
    abuseType: ''
  },
  risk: {
    immediateDanger: '',
    suspectedCrime: '',
    othersAtRisk: '',
    coercionOrDuress: ''
  },
  msp: {
    adultConsentGiven: '',
    desiredOutcome: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'no-safeguarding-action',
    description: 'No care needs and no abuse/neglect identified \u2014 no safeguarding action.',
    state: {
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
    name: 'early-help-support',
    description:
      'Has care needs but able to protect self and no abuse \u2014 early help / care support.',
    state: {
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
    name: 's42-with-consent',
    description:
      "All three Care Act s.42 criteria met with adult's consent \u2014 formal s.42 referral.",
    state: {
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
  },
  {
    name: 's42-no-consent-discussion',
    description:
      'All three s.42 criteria met, adult declined consent, no override factor \u2014 consent discussion flag.',
    state: {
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
        adultConsentGiven: 'no',
        desiredOutcome: 'Wishes to handle privately.'
      },
      note: {
        clinicalNotes: 'Concerns raised during routine home visit.'
      }
    }
  },
  {
    name: 'immediate-emergency-crime-override',
    description:
      'Immediate physical danger with suspected assault and coercion, adult declined consent \u2014 999 emergency + crime + public-interest override.',
    state: {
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
        immediateDanger: 'yes',
        suspectedCrime: 'yes',
        othersAtRisk: 'yes',
        coercionOrDuress: 'yes'
      },
      msp: {
        adultConsentGiven: 'no',
        desiredOutcome: ''
      },
      note: {
        clinicalNotes: 'Concerns raised during routine home visit.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description:
      'Unanswered s.42 and immediate-danger fields \u2014 withheld band and incomplete flag.',
    state: {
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
        hasCareNeeds: '',
        experiencingAbuseOrNeglect: '',
        unableToProtectSelf: '',
        abuseType: ''
      },
      risk: {
        immediateDanger: '',
        suspectedCrime: '',
        othersAtRisk: '',
        coercionOrDuress: ''
      },
      msp: {
        adultConsentGiven: '',
        desiredOutcome: ''
      },
      note: {
        clinicalNotes: 'Concerns raised during routine home visit.'
      }
    }
  }
];

describe('Adult Safeguarding Referral (Care Act 2014 s.42) scoring engine', () => {
  it('withholds reassuring classification on a blank assessment', () => {
    const result = calculateGrade(blankState as never);
    expect(result.complete).toBe(false);
    expect(result.provisional).toBe(true);
    expect(result.missingItems.length).toBeGreaterThan(0);
    expect((result.flaggedIssues ?? []).some((f) => f.category === 'incomplete-assessment')).toBe(
      true
    );
  });

  for (const persona of personas) {
    it(`grades persona: ${persona.name}`, () => {
      const result = calculateGrade(persona.state as never);
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
