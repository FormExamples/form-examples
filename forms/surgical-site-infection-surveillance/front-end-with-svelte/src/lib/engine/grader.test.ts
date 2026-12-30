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
        clinicianRole: 'nurse',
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
        clinicianRole: 'nurse',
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
        clinicianRole: 'nurse',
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
        clinicianRole: 'nurse',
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
        clinicianRole: 'nurse',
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
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
