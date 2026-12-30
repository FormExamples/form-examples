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
  d4: {
    visionStandardMet: '',
    neurologicalClear: '',
    cardiacBpClear: '',
    sleepApnoeaControlled: '',
    psychiatricSubstanceClear: '',
    musculoskeletalClear: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'meets-group2',
    description: 'All six D4 sections clear \u2014 meets Group 2 vocational driving standards.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'yes',
        neurologicalClear: 'yes',
        cardiacBpClear: 'yes',
        sleepApnoeaControlled: 'yes',
        psychiatricSubstanceClear: 'yes',
        musculoskeletalClear: 'yes'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    name: 'msk-assessment-needed',
    description:
      'All major medical sections clear, minor MSK limitation requiring DVLA assessment.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'yes',
        neurologicalClear: 'yes',
        cardiacBpClear: 'yes',
        sleepApnoeaControlled: 'yes',
        psychiatricSubstanceClear: 'yes',
        musculoskeletalClear: 'no'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    name: 'unfit-multiple-flags',
    description:
      'Fails vision, neurology, cardiac, untreated OSA, and psychiatric checks \u2014 refer to DVLA / must not drive.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: 'no',
        neurologicalClear: 'no',
        cardiacBpClear: 'no',
        sleepApnoeaControlled: 'no',
        psychiatricSubstanceClear: 'no',
        musculoskeletalClear: 'yes'
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All six D4 sections blank \u2014 withheld Group 2 fitness clearance.',
    state: {
      context: {
        clinicianName: 'Dr P. Hughes',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'occupational-health'
      },
      identification: {
        patientIdentifier: 'DVLA-6301'
      },
      d4: {
        visionStandardMet: '',
        neurologicalClear: '',
        cardiacBpClear: '',
        sleepApnoeaControlled: '',
        psychiatricSubstanceClear: '',
        musculoskeletalClear: ''
      },
      note: {
        clinicalNotes: 'Full Group 2 D4 examination normal; BP 126/78 mmHg.'
      }
    }
  }
];

describe('UK DVLA D4 Form — Group 2 (Lorry/Bus) Medical Examination scoring engine', () => {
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
