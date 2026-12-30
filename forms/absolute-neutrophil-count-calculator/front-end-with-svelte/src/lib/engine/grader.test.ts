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
  cbc: {
    wbc10e9L: null,
    segmentedNeutrophilsPct: null,
    bandsPct: null,
    febrileOrUnwell: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'normal-3-6',
    description: 'WBC 6.0, 58% segs + 2% bands -> ANC 3.60 (normal).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 6.0,
        segmentedNeutrophilsPct: 58,
        bandsPct: 2,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'mild-1-2',
    description: 'WBC 3.0, 40% segs -> ANC 1.20 (mild neutropenia).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 3.0,
        segmentedNeutrophilsPct: 40,
        bandsPct: 0,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'moderate-0-72',
    description: 'WBC 1.8, 40% segs -> ANC 0.72 (moderate neutropenia).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 1.8,
        segmentedNeutrophilsPct: 40,
        bandsPct: 0,
        febrileOrUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'severe-febrile-sepsis',
    description:
      'WBC 0.8, 20% segs, fever 38.6 C -> ANC 0.16 (1-hour neutropenic sepsis emergency).',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: 0.8,
        segmentedNeutrophilsPct: 20,
        bandsPct: 0,
        febrileOrUnwell: 'yes'
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank FBC \u2014 withheld normal ANC clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'oncology'
      },
      identification: {
        patientIdentifier: 'ANC-1301'
      },
      cbc: {
        wbc10e9L: null,
        segmentedNeutrophilsPct: null,
        bandsPct: null,
        febrileOrUnwell: ''
      },
      note: {
        clinicalNotes: 'Pre-cycle chemotherapy bloods.'
      }
    }
  }
];

describe('Absolute Neutrophil Count (ANC) & Neutropenic Sepsis Calculator scoring engine', () => {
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
