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
    astUL: null,
    astUpperLimitNormalUL: null,
    platelets10e9L: null
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-0-25',
    description: 'AST 24 (ULN 40), Plt 240 -> APRI 0.25.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 24,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 240
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  },
  {
    name: 'indeterminate-0-83',
    description: 'AST 60 (ULN 40), Plt 180 -> APRI 0.83.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 60,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 180
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  },
  {
    name: 'significant-1-67',
    description: 'AST 80 (ULN 40), Plt 120 -> APRI 1.67.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 80,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 120
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  },
  {
    name: 'cirrhosis-3-00',
    description: 'AST 120 (ULN 40), Plt 100 -> APRI 3.00.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: 120,
        astUpperLimitNormalUL: 40,
        platelets10e9L: 100
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank APRI labs \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: 'Dr G. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:30',
        careSetting: 'hepatology'
      },
      identification: {
        patientIdentifier: 'APR-1601'
      },
      labs: {
        astUL: null,
        astUpperLimitNormalUL: null,
        platelets10e9L: null
      },
      note: {
        clinicalNotes: 'Chronic HBV non-invasive fibrosis monitoring.'
      }
    }
  }
];

describe('APRI \u2014 AST-to-Platelet Ratio Index Calculator scoring engine', () => {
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
