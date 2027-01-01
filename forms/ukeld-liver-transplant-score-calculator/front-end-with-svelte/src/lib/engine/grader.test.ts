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
  labs: {
    inr: null,
    creatinineUmolL: null,
    bilirubinUmolL: null,
    sodiumMmolL: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'below-listing-48',
    description: 'INR 1.1, Cr 70, Bili 18, Na 140 -> UKELD 48 (<49).',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: 1.1,
        creatinineUmolL: 70,
        bilirubinUmolL: 18,
        sodiumMmolL: 140
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  },
  {
    name: 'meets-listing-55',
    description: 'INR 1.7, Cr 110, Bili 65, Na 134 -> UKELD 55 (listing threshold).',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: 1.7,
        creatinineUmolL: 110,
        bilirubinUmolL: 65,
        sodiumMmolL: 134
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  },
  {
    name: 'high-mortality-66',
    description: 'INR 2.6, Cr 220, Bili 250, Na 126 -> UKELD 66 (urgent transplant).',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: 2.6,
        creatinineUmolL: 220,
        bilirubinUmolL: 250,
        sodiumMmolL: 126
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank UKELD labs \u2014 withheld below-listing band.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'UKL-1401'
      },
      labs: {
        inr: null,
        creatinineUmolL: null,
        bilirubinUmolL: null,
        sodiumMmolL: null
      },
      note: {
        clinicalNotes: 'Compensated cirrhosis outpatient review.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'below-listing-48': ['below-listing-threshold', 48],
  'meets-listing-55': ['meets-nhsbt-listing-threshold', 58],
  'high-mortality-66': ['high-mortality-urgent-transplant', 71],
  'incomplete-blank': ['', null]
};

describe('UKELD \u2014 UK Model for End-Stage Liver Disease Calculator scoring engine', () => {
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

describe('UKELD constant and thresholds', () => {
  const grade = (bilirubinUmolL: number) =>
    calculateGrade({
      ...blankState,
      labs: { inr: 1.1, creatinineUmolL: 70, bilirubinUmolL, sodiumMmolL: 139 }
    } as never);

  it.each([
    [17, 48, 'below-listing-threshold', []],
    [19, 48, 'below-listing-threshold', []],
    [22, 49, 'meets-nhsbt-listing-threshold', ['F-UKELD-LIST-001']]
  ])('bilirubin %d gives %d, %s', (bilirubin, score, band, flags) => {
    const result = grade(bilirubin);
    expect(result.score).toBe(score);
    expect(result.riskBand).toBe(band);
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual(flags);
  });
});
