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

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'no-safeguarding-action': ['no-safeguarding-action', 0],
  'early-help-support': ['early-help-and-support', 1],
  's42-with-consent': ['section-42-referral', 3],
  's42-no-consent-discussion': ['section-42-referral', 3],
  'immediate-emergency-crime-override': ['immediate-emergency', 6],
  'incomplete-blank': ['', null]
};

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
      expect([result.riskBand, result.score]).toEqual(expected[persona.name]);
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});

describe('wider risk factors', () => {
  const none = personas[0]!.state;
  const grade = (risk: object) =>
    calculateGrade({ ...none, risk: { ...none.risk, ...risk } } as never);

  it('never says no safeguarding action when a crime, coercion or others are at risk', () => {
    const result = grade({ suspectedCrime: 'yes', othersAtRisk: 'yes', coercionOrDuress: 'yes' });
    expect(result.riskBand).toBe('early-help-and-support');
    expect(result.score).toBe(0);
    expect((result.flaggedIssues ?? []).map((f) => [f.id, f.priority])).toEqual([
      ['F-SG-CRIME-001', 'high'],
      ['F-SG-OTHERS-001', 'high'],
      ['F-SG-COERCION-001', 'high']
    ]);
  });

  it('treats each factor on its own the same way', () => {
    for (const key of ['suspectedCrime', 'othersAtRisk', 'coercionOrDuress']) {
      expect(grade({ [key]: 'yes' }).riskBand).toBe('early-help-and-support');
    }
  });

  it('withholds the band when the three answers are blank', () => {
    const result = grade({ suspectedCrime: '', othersAtRisk: '', coercionOrDuress: '' });
    expect(result.riskBand).toBe('');
    expect(result.complete).toBe(false);
    expect(result.missingItems).toEqual([
      'suspected criminal offence check',
      'others at risk check',
      'coercion or duress check'
    ]);
  });

  it('keeps no safeguarding action when every answer is no', () => {
    expect(grade({}).riskBand).toBe('no-safeguarding-action');
  });
});
