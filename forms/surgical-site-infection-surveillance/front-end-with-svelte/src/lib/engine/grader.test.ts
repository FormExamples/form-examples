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
  ssi: {
    purulentDrainage: '',
    positiveMicrobiology: '',
    deepOrOrganInvolvement: '',
    prostheticImplantPresent: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'clean-wound-0',
    description: 'Clean healed wound \u2014 no SSI.',
    state: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'no',
        positiveMicrobiology: 'no',
        deepOrOrganInvolvement: 'none',
        prostheticImplantPresent: 'no'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  },
  {
    name: 'superficial-ssi-3',
    description: 'Positive culture + superficial erythema -> Superficial Incisional SSI.',
    state: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'no',
        positiveMicrobiology: 'yes',
        deepOrOrganInvolvement: 'superficial-only',
        prostheticImplantPresent: 'no'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  },
  {
    name: 'deep-incisional-6',
    description: 'Purulent drainage + deep fascial dehiscence -> Deep Incisional SSI.',
    state: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'yes',
        positiveMicrobiology: 'no',
        deepOrOrganInvolvement: 'deep-incisional',
        prostheticImplantPresent: 'no'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  },
  {
    name: 'organ-space-prosthetic-10',
    description:
      'Organ/space infection with prosthetic hip implant -> urgent surgical review flag.',
    state: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: 'yes',
        positiveMicrobiology: 'yes',
        deepOrOrganInvolvement: 'organ-space',
        prostheticImplantPresent: 'yes'
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank SSI screen \u2014 withheld clean clearance.',
    state: {
      context: {
        clinicianName: 'RN M. Bell',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'infection-control'
      },
      identification: {
        patientIdentifier: 'SSI-6201'
      },
      ssi: {
        purulentDrainage: '',
        positiveMicrobiology: '',
        deepOrOrganInvolvement: '',
        prostheticImplantPresent: ''
      },
      note: {
        clinicalNotes: 'Clean healed laparoscopic incision at Day 30.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'clean-wound-0': ['no-ssi-identified', 0],
  'superficial-ssi-3': ['superficial-incisional-ssi', 3],
  'deep-incisional-6': ['deep-or-organ-space-ssi', 6],
  'organ-space-prosthetic-10': ['deep-or-organ-space-ssi', 10],
  'incomplete-blank': ['', null]
};

describe('Surgical Site Infection (SSI) Surveillance Form scoring engine', () => {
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

describe('CDC NHSN depth decides the class', () => {
  const grade = (
    purulentDrainage: string,
    positiveMicrobiology: string,
    deepOrOrganInvolvement: string,
    prostheticImplantPresent = 'no'
  ) =>
    calculateGrade({
      ...blankState,
      ssi: {
        purulentDrainage,
        positiveMicrobiology,
        deepOrOrganInvolvement,
        prostheticImplantPresent
      }
    } as never);

  it.each([
    ['no', 'no', 'organ-space', 'deep-or-organ-space-ssi', ['F-SSI-DEEP-001']],
    ['yes', 'yes', 'superficial-only', 'superficial-incisional-ssi', []],
    ['no', 'no', 'superficial-only', 'no-ssi-identified', ['F-SSI-SIGNS-001']],
    ['yes', 'no', 'none', '', ['F-SSI-DEPTH-001']],
    ['no', 'no', 'none', 'no-ssi-identified', []]
  ])('pus %s, culture %s, depth %s gives "%s"', (pus, culture, depth, band, flags) => {
    const result = grade(pus, culture, depth);
    expect(result.riskBand).toBe(band);
    expect((result.flaggedIssues ?? []).map((f) => f.id)).toEqual(flags);
  });

  it('adds the implant flag only when SSI is indicated', () => {
    const ids = (r: ReturnType<typeof grade>) => (r.flaggedIssues ?? []).map((f) => f.id);
    expect(ids(grade('yes', 'no', 'superficial-only', 'yes'))).toEqual(['F-SSI-IMP-001']);
    expect(ids(grade('no', 'no', 'superficial-only', 'yes'))).toEqual(['F-SSI-SIGNS-001']);
  });
});
