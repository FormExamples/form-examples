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
  apfel: {
    femaleSex: '',
    nonSmoker: '',
    historyPonvOrMotionSickness: '',
    postopOpioidsExpected: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Zero Apfel risk factors \u2014 10% PONV risk.',
    state: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: 'no',
        nonSmoker: 'no',
        historyPonvOrMotionSickness: 'no',
        postopOpioidsExpected: 'no'
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  },
  {
    name: 'moderate-risk-2',
    description: 'Female non-smoker without prior PONV or opioids \u2014 Apfel 2 (39% risk).',
    state: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: 'yes',
        nonSmoker: 'yes',
        historyPonvOrMotionSickness: 'no',
        postopOpioidsExpected: 'no'
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  },
  {
    name: 'high-risk-4',
    description:
      'All four Apfel risk factors present \u2014 Apfel 4 (79% risk), multimodal TIVA + antiemetics.',
    state: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: 'yes',
        nonSmoker: 'yes',
        historyPonvOrMotionSickness: 'yes',
        postopOpioidsExpected: 'yes'
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All four factors blank \u2014 withheld low-risk classification.',
    state: {
      context: {
        clinicianName: 'Dr F. Morris',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'pre-op-clinic'
      },
      identification: {
        patientIdentifier: 'ANA-2401'
      },
      apfel: {
        femaleSex: '',
        nonSmoker: '',
        historyPonvOrMotionSickness: '',
        postopOpioidsExpected: ''
      },
      note: {
        clinicalNotes: 'Day-case hernia repair under local/regional anaesthesia.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk', 0],
  'moderate-risk-2': ['moderate-risk', 2],
  'high-risk-4': ['high-risk', 4],
  'incomplete-blank': ['', null]
};

describe('Apfel Score for Postoperative Nausea and Vomiting (PONV) scoring engine', () => {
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

describe('antiemetic advice by number of risk factors', () => {
  const grade = (femaleSex: string) =>
    calculateGrade({
      ...blankState,
      apfel: {
        femaleSex,
        nonSmoker: 'no',
        historyPonvOrMotionSickness: 'no',
        postopOpioidsExpected: 'no'
      }
    } as never);

  it('advises two antiemetics for one risk factor, in the low band', () => {
    const result = grade('yes');
    expect(result.score).toBe(1);
    expect(result.riskBand).toBe('low-risk');
    expect(result.recommendedAction).toContain('administer 2 prophylactic antiemetics');
  });

  it('advises no routine multimodal prophylaxis for none', () => {
    const result = grade('no');
    expect(result.score).toBe(0);
    expect(result.riskBand).toBe('low-risk');
    expect(result.recommendedAction).toContain('no routine multimodal prophylaxis');
  });
});
