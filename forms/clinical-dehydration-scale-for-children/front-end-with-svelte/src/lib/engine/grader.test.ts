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
  cds: {
    generalAppearance: '',
    eyes: '',
    mucousMembranes: '',
    tears: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'no-dehydration-0',
    description: 'CDS 0 \u2014 well-hydrated child.',
    state: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '0',
        eyes: '0',
        mucousMembranes: '0',
        tears: '0'
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  },
  {
    name: 'some-dehydration-4',
    description: 'CDS 4 \u2014 thirsty, slightly sunken eyes, sticky mucosa, decreased tears.',
    state: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '1',
        eyes: '1',
        mucousMembranes: '1',
        tears: '1'
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  },
  {
    name: 'severe-dehydration-8',
    description: 'CDS 8 \u2014 drowsy/limp, very sunken eyes, dry mucosa, absent tears.',
    state: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '2',
        eyes: '2',
        mucousMembranes: '2',
        tears: '2'
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank CDS \u2014 withheld well-hydrated clearance.',
    state: {
      context: {
        clinicianName: 'RN C. Walsh',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T17:00',
        careSetting: 'paediatric-ed'
      },
      identification: {
        patientIdentifier: 'PED-5201'
      },
      cds: {
        generalAppearance: '',
        eyes: '',
        mucousMembranes: '',
        tears: ''
      },
      note: {
        clinicalNotes: 'Tolerating oral fluids well.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'no-dehydration-0': ['no-dehydration', 0],
  'some-dehydration-4': ['some-dehydration', 4],
  'severe-dehydration-8': ['moderate-to-severe-dehydration', 8],
  'incomplete-blank': ['', null]
};

describe('Clinical Dehydration Scale (CDS) for Children scoring engine', () => {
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
