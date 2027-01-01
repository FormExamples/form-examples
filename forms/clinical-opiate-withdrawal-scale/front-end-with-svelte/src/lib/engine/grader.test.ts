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
  cows: {
    restingPulse: '',
    sweating: '',
    restlessness: '',
    pupilSize: '',
    boneJointAches: '',
    runnyNoseTearing: '',
    giUpset: '',
    tremor: '',
    yawning: '',
    anxietyIrritability: '',
    goosefleshSkin: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'none-0',
    description: 'Zero opioid withdrawal signs \u2014 COWS 0.',
    state: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '0',
        sweating: '0',
        restlessness: '0',
        pupilSize: '0',
        boneJointAches: '0',
        runnyNoseTearing: '0',
        giUpset: '0',
        tremor: '0',
        yawning: '0',
        anxietyIrritability: '0',
        goosefleshSkin: '0'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    name: 'mild-10',
    description: 'Mild autonomic/somatic symptoms \u2014 COWS 10.',
    state: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '1',
        sweating: '1',
        restlessness: '1',
        pupilSize: '1',
        boneJointAches: '1',
        runnyNoseTearing: '1',
        giUpset: '1',
        tremor: '1',
        yawning: '1',
        anxietyIrritability: '1',
        goosefleshSkin: '0'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    name: 'moderate-21',
    description: 'Moderate opioid withdrawal \u2014 COWS 21, buprenorphine induction window.',
    state: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '2',
        sweating: '2',
        restlessness: '3',
        pupilSize: '2',
        boneJointAches: '2',
        runnyNoseTearing: '2',
        giUpset: '2',
        tremor: '2',
        yawning: '2',
        anxietyIrritability: '2',
        goosefleshSkin: '0'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    name: 'moderately-severe-28',
    description: 'Moderately severe withdrawal with sweating/GI/piloerection \u2014 COWS 28.',
    state: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '4',
        sweating: '3',
        restlessness: '3',
        pupilSize: '2',
        boneJointAches: '2',
        runnyNoseTearing: '2',
        giUpset: '3',
        tremor: '2',
        yawning: '2',
        anxietyIrritability: '2',
        goosefleshSkin: '3'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    name: 'severe-48',
    description: 'Maximal severe opioid withdrawal \u2014 COWS 48.',
    state: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '4',
        sweating: '4',
        restlessness: '5',
        pupilSize: '5',
        boneJointAches: '4',
        runnyNoseTearing: '4',
        giUpset: '5',
        tremor: '4',
        yawning: '4',
        anxietyIrritability: '4',
        goosefleshSkin: '5'
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All 11 COWS items blank \u2014 withheld band.',
    state: {
      context: {
        clinicianName: 'Dr N. Reid',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:30',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'OP-1201'
      },
      cows: {
        restingPulse: '',
        sweating: '',
        restlessness: '',
        pupilSize: '',
        boneJointAches: '',
        runnyNoseTearing: '',
        giUpset: '',
        tremor: '',
        yawning: '',
        anxietyIrritability: '',
        goosefleshSkin: ''
      },
      note: {
        clinicalNotes: 'Comfortable.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'none-0': ['no-active-withdrawal', 0],
  'mild-10': ['mild-withdrawal', 10],
  'moderate-21': ['moderate-withdrawal', 21],
  'moderately-severe-28': ['moderately-severe', 28],
  'severe-48': ['severe-withdrawal', 48],
  'incomplete-blank': ['', null]
};

describe('Clinical Opiate Withdrawal Scale (COWS) scoring engine', () => {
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
