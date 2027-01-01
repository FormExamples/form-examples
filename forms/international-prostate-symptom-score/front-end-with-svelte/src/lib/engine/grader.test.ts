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
  ipss: {
    q1IncompleteEmptying: '',
    q2Frequency: '',
    q3Intermittency: '',
    q4Urgency: '',
    q5WeakStream: '',
    q6Straining: '',
    q7Nocturia: '',
    q8QualityOfLife: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-0',
    description: 'IPSS 0, QoL 0 \u2014 minimal LUTS.',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '0',
        q2Frequency: '0',
        q3Intermittency: '0',
        q4Urgency: '0',
        q5WeakStream: '0',
        q6Straining: '0',
        q7Nocturia: '0',
        q8QualityOfLife: '0'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    name: 'mild-1s',
    description: 'IPSS 7, QoL 1 \u2014 mild LUTS (covers value 1 across all 7 items).',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '1',
        q2Frequency: '1',
        q3Intermittency: '1',
        q4Urgency: '1',
        q5WeakStream: '1',
        q6Straining: '1',
        q7Nocturia: '1',
        q8QualityOfLife: '1'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    name: 'moderate-14',
    description: 'IPSS 14, QoL 3 \u2014 moderate LUTS.',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '2',
        q2Frequency: '2',
        q3Intermittency: '2',
        q4Urgency: '2',
        q5WeakStream: '2',
        q6Straining: '2',
        q7Nocturia: '2',
        q8QualityOfLife: '3'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    name: 'severe-21',
    description: 'IPSS 21, QoL 4 \u2014 severe LUTS (covers value 3).',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '3',
        q2Frequency: '3',
        q3Intermittency: '3',
        q4Urgency: '3',
        q5WeakStream: '3',
        q6Straining: '3',
        q7Nocturia: '3',
        q8QualityOfLife: '4'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    name: 'severe-28',
    description: 'IPSS 28, QoL 5 \u2014 severe LUTS with high bother flag.',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '4',
        q2Frequency: '4',
        q3Intermittency: '4',
        q4Urgency: '4',
        q5WeakStream: '4',
        q6Straining: '4',
        q7Nocturia: '4',
        q8QualityOfLife: '5'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    name: 'severe-35',
    description: 'IPSS 35, QoL 6 \u2014 maximum LUTS severity (covers value 5).',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '5',
        q2Frequency: '5',
        q3Intermittency: '5',
        q4Urgency: '5',
        q5WeakStream: '5',
        q6Straining: '5',
        q7Nocturia: '5',
        q8QualityOfLife: '6'
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank IPSS \u2014 withheld mild clearance.',
    state: {
      context: {
        clinicianName: 'Dr K. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'urology'
      },
      identification: {
        patientIdentifier: 'URO-5501'
      },
      ipss: {
        q1IncompleteEmptying: '',
        q2Frequency: '',
        q3Intermittency: '',
        q4Urgency: '',
        q5WeakStream: '',
        q6Straining: '',
        q7Nocturia: '',
        q8QualityOfLife: ''
      },
      note: {
        clinicalNotes: 'Minimal urinary symptoms.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'mild-0': ['mild-luts', 0],
  'mild-1s': ['mild-luts', 7],
  'moderate-14': ['moderate-luts', 14],
  'severe-21': ['severe-luts', 21],
  'severe-28': ['severe-luts', 28],
  'severe-35': ['severe-luts', 35],
  'incomplete-blank': ['', null]
};

describe('International Prostate Symptom Score (IPSS) scoring engine', () => {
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
