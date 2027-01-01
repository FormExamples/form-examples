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
  fluid: {
    weightKg: null,
    serumSodiumMmolL: null,
    tbwGroup: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-sodium',
    description: 'Adult male 70 kg, Na 142 -> no hypernatraemic deficit.',
    state: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: 70,
        serumSodiumMmolL: 142,
        tbwGroup: 'adult-male'
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  },
  {
    name: 'moderate-elderly-female',
    description: 'Elderly female 60 kg, Na 152 -> 2.31 L deficit.',
    state: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: 60,
        serumSodiumMmolL: 152,
        tbwGroup: 'elderly-female'
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  },
  {
    name: 'severe-hypernatraemia-162',
    description: 'Elderly male 65 kg, Na 162 -> 5.11 L deficit with cerebral-oedema rate guard.',
    state: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: 65,
        serumSodiumMmolL: 162,
        tbwGroup: 'elderly-male'
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank inputs \u2014 withheld normal clearance.',
    state: {
      context: {
        clinicianName: 'Dr J. Reed',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'acute-medicine'
      },
      identification: {
        patientIdentifier: 'FWD-7201'
      },
      fluid: {
        weightKg: null,
        serumSodiumMmolL: null,
        tbwGroup: ''
      },
      note: {
        clinicalNotes: 'Normonatraemic.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'normal-sodium': ['no-free-water-deficit', 0.6],
  'moderate-elderly-female': ['mild-moderate-hypernatraemia', 2.31],
  'severe-hypernatraemia-162': ['severe-hypernatraemia', 5.11],
  'incomplete-blank': ['', null]
};

describe('Free Water Deficit Calculator in Hypernatraemia scoring engine', () => {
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

describe('published cut-offs', () => {
  it('sodium 120 is not classed as no deficit', () => {
    const result = calculateGrade({
      ...blankState,
      fluid: {
        ...blankState.fluid,
        weightKg: 70,
        serumSodiumMmolL: 120,
        tbwGroup: 'adult-male'
      }
    } as never);
    expect(result.score).toBe(null);
    expect(result.riskBand).toBe('');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual(['F-FWD-HYPONA-001']);
  });

  it('sodium 135 has no deficit and no flag', () => {
    const result = calculateGrade({
      ...blankState,
      fluid: {
        ...blankState.fluid,
        weightKg: 70,
        serumSodiumMmolL: 135,
        tbwGroup: 'adult-male'
      }
    } as never);
    expect(result.score).toBe(0);
    expect(result.riskBand).toBe('no-free-water-deficit');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([]);
  });

  it('sodium 120 alone is flagged on an incomplete assessment', () => {
    const result = calculateGrade({
      ...blankState,
      fluid: {
        ...blankState.fluid,
        serumSodiumMmolL: 120
      }
    } as never);
    expect(result.score).toBe(null);
    expect(result.riskBand).toBe('');
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual([
      'F-FWD-HYPONA-001',
      'F-INCOMPLETE-001'
    ]);
  });
});
