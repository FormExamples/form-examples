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
  symptoms: {
    migrationOfPain: '',
    anorexia: '',
    nauseaOrVomiting: ''
  },
  signs: {
    rlqTenderness: '',
    reboundTenderness: '',
    elevatedTemperature: ''
  },
  labs: {
    leukocytosis: '',
    leftShift: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-probability-0',
    description: 'All eight MANTRELS criteria absent \u2014 Alvarado 0, low probability.',
    state: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: 'no',
        anorexia: 'no',
        nauseaOrVomiting: 'no'
      },
      signs: {
        rlqTenderness: 'no',
        reboundTenderness: 'no',
        elevatedTemperature: 'no'
      },
      labs: {
        leukocytosis: 'no',
        leftShift: 'no'
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  },
  {
    name: 'equivocal-5',
    description:
      'Migration, anorexia, nausea, and RLQ tenderness with normal WBC \u2014 Alvarado 5, equivocal.',
    state: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: 'yes',
        anorexia: 'yes',
        nauseaOrVomiting: 'yes'
      },
      signs: {
        rlqTenderness: 'yes',
        reboundTenderness: 'no',
        elevatedTemperature: 'no'
      },
      labs: {
        leukocytosis: 'no',
        leftShift: 'no'
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  },
  {
    name: 'high-probability-10',
    description:
      'Classic acute appendicitis with rebound, fever, leukocytosis, and left shift \u2014 Alvarado 10.',
    state: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: 'yes',
        anorexia: 'yes',
        nauseaOrVomiting: 'yes'
      },
      signs: {
        rlqTenderness: 'yes',
        reboundTenderness: 'yes',
        elevatedTemperature: 'yes'
      },
      labs: {
        leukocytosis: 'yes',
        leftShift: 'yes'
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All MANTRELS criteria blank \u2014 withheld low-probability classification.',
    state: {
      context: {
        clinicianName: 'Dr H. Bell',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T19:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'SUR-9401'
      },
      symptoms: {
        migrationOfPain: '',
        anorexia: '',
        nauseaOrVomiting: ''
      },
      signs: {
        rlqTenderness: '',
        reboundTenderness: '',
        elevatedTemperature: ''
      },
      labs: {
        leukocytosis: '',
        leftShift: ''
      },
      note: {
        clinicalNotes: 'Soft, non-tender abdomen.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-probability-0': ['low-probability', 0],
  'equivocal-5': ['equivocal', 5],
  'high-probability-10': ['high-probability', 10],
  'incomplete-blank': ['', null]
};

describe('Alvarado Score for Acute Appendicitis (MANTRELS) scoring engine', () => {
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
