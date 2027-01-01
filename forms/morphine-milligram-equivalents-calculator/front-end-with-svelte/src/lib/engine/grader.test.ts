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
  opioid: {
    opioidAgent: '',
    dailyDoseAmount: null,
    concurrentBenzodiazepine: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'lower-morphine-30',
    description: 'Oral morphine 30 mg/day, no benzo -> 30 MME/day.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: 'morphine-oral',
        dailyDoseAmount: 30,
        concurrentBenzodiazepine: 'no'
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  },
  {
    name: 'elevated-oxycodone-60',
    description: 'Oral oxycodone 40 mg/day -> 60 MME/day (naloxone alert).',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: 'oxycodone-oral',
        dailyDoseAmount: 40,
        concurrentBenzodiazepine: 'no'
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  },
  {
    name: 'high-fentanyl-benzo-120',
    description: 'Fentanyl 50 mcg/hr patch + diazepam -> 120 MME/day (both high alerts).',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: 'fentanyl-patch-mcg-hr',
        dailyDoseAmount: 50,
        concurrentBenzodiazepine: 'yes'
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank opioid inputs \u2014 withheld lower-burden clearance.',
    state: {
      context: {
        clinicianName: 'Pharm R. Patel',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'pharmacy'
      },
      identification: {
        patientIdentifier: 'MME-9001'
      },
      opioid: {
        opioidAgent: '',
        dailyDoseAmount: null,
        concurrentBenzodiazepine: ''
      },
      note: {
        clinicalNotes: 'Short-course postoperative analgesia.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'lower-morphine-30': ['lower-opioid-burden', 30],
  'elevated-oxycodone-60': ['elevated-risk-50-to-89', 60],
  'high-fentanyl-benzo-120': ['high-overdose-risk-90-plus', 120],
  'incomplete-blank': ['', null]
};

describe('Morphine Milligram Equivalents (MME/day) Calculator scoring engine', () => {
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

describe('CDC 2022 conversion factors and thresholds', () => {
  const grade = (
    opioidAgent: string,
    dailyDoseAmount: number | null,
    concurrentBenzodiazepine = 'no'
  ) =>
    calculateGrade({
      ...blankState,
      opioid: { opioidAgent, dailyDoseAmount, concurrentBenzodiazepine }
    } as never);
  const ids = (r: ReturnType<typeof grade>) => (r.flaggedIssues ?? []).map((f) => f.id);

  it.each([
    ['morphine-oral', 100, 100],
    ['oxycodone-oral', 100, 150],
    ['hydromorphone-oral', 20, 100],
    ['tramadol-oral', 400, 80],
    ['codeine-oral', 200, 30],
    ['fentanyl-patch-mcg-hr', 25, 60]
  ])('converts %s %d to %d MME', (agent, dose, mme) => {
    expect(grade(agent, dose).score).toBe(mme);
  });

  it('bands tramadol 400 mg/day as elevated, with the naloxone flag', () => {
    const result = grade('tramadol-oral', 400);
    expect(result.riskBand).toBe('elevated-risk-50-to-89');
    expect(ids(result)).toEqual(['F-MME-NALOX-001']);
  });

  it('does not round 49.96 up to the threshold', () => {
    const result = grade('morphine-oral', 49.96);
    expect(result.score).toBe(49.9);
    expect(result.riskBand).toBe('lower-opioid-burden');
    expect(ids(result)).toEqual([]);
  });

  it('withholds the lower band beside a benzodiazepine flag', () => {
    const result = grade('morphine-oral', 30, 'yes');
    expect(result.riskBand).toBe('');
    expect(ids(result)).toEqual(['F-MME-BENZO-001']);
  });

  it('flags a benzodiazepine even without a dose', () => {
    const result = grade('', null, 'yes');
    expect(result.score).toBeNull();
    expect(ids(result)).toEqual(['F-MME-BENZO-001', 'F-INCOMPLETE-001']);
  });
});
