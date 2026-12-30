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
  wound: {
    npiapStage: '',
    lengthXWidth: '',
    exudateAmount: '',
    tissueType: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'mild-cat1-2',
    description: 'Category 1, PUSH 2 \u2014 healing wound.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-1',
        lengthXWidth: '1',
        exudateAmount: '0',
        tissueType: '1'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'moderate-cat2-6',
    description: 'Category 2, area 3, light exudate, granulation -> PUSH 6.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-2',
        lengthXWidth: '3',
        exudateAmount: '1',
        tissueType: '2'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'severe-cat3-11',
    description: 'Category 3, area 6, moderate exudate, slough -> PUSH 11 + reportable incident.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-3',
        lengthXWidth: '6',
        exudateAmount: '2',
        tissueType: '3'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'severe-cat4-15',
    description: 'Category 4, area 8, heavy exudate, necrotic -> PUSH 15.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'category-4',
        lengthXWidth: '8',
        exudateAmount: '3',
        tissueType: '4'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'severe-unstageable-17',
    description: 'Unstageable, area 10, heavy exudate, necrotic eschar -> PUSH 17.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: 'unstageable',
        lengthXWidth: '10',
        exudateAmount: '3',
        tissueType: '4'
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank wound staging \u2014 withheld healing clearance.',
    state: {
      context: {
        clinicianName: 'RN K. Morris',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'tissue-viability'
      },
      identification: {
        patientIdentifier: 'WND-6101'
      },
      wound: {
        npiapStage: '',
        lengthXWidth: '',
        exudateAmount: '',
        tissueType: ''
      },
      note: {
        clinicalNotes: 'Healing superficial sacral erythema.'
      }
    }
  }
];

describe('Pressure Ulcer Staging (NPIAP/EPUAP) & PUSH 3.0 Tool scoring engine', () => {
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
