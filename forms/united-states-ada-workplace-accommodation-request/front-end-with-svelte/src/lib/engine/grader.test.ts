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
  request: {
    functionalLimitation: '',
    requestedAccommodation: '',
    affectsEssentialFunctions: ''
  },
  review: {
    interactiveDialogueHeld: '',
    undueHardshipClaimed: '',
    confidentialFileSeparated: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'ready-to-implement',
    description: 'Interactive dialogue complete, confidential file separated, no undue hardship.',
    state: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation:
          'Sensory overload in open-plan office affecting sustained concentration.',
        requestedAccommodation:
          'Quiet workstation or noise-cancelling headset + 2 remote days/week.',
        affectsEssentialFunctions: 'yes'
      },
      review: {
        interactiveDialogueHeld: 'yes',
        undueHardshipClaimed: 'no',
        confidentialFileSeparated: 'yes'
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  },
  {
    name: 'dialogue-pending',
    description: 'Request received but interactive dialogue not yet held.',
    state: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation:
          'Sensory overload in open-plan office affecting sustained concentration.',
        requestedAccommodation:
          'Quiet workstation or noise-cancelling headset + 2 remote days/week.',
        affectsEssentialFunctions: 'yes'
      },
      review: {
        interactiveDialogueHeld: 'no',
        undueHardshipClaimed: 'no',
        confidentialFileSeparated: 'yes'
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  },
  {
    name: 'undue-hardship-confidentiality',
    description:
      'Undue hardship asserted and medical records not separated \u2014 legal + confidentiality flags.',
    state: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation:
          'Sensory overload in open-plan office affecting sustained concentration.',
        requestedAccommodation:
          'Quiet workstation or noise-cancelling headset + 2 remote days/week.',
        affectsEssentialFunctions: 'yes'
      },
      review: {
        interactiveDialogueHeld: 'yes',
        undueHardshipClaimed: 'yes',
        confidentialFileSeparated: 'no'
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All fields blank \u2014 withheld ready-to-implement status.',
    state: {
      context: {
        clinicianName: 'A. Rivera (ADA Coordinator)',
        clinicianRole: 'other',
        assessedAt: '2026-08-22T10:00',
        careSetting: 'human-resources'
      },
      identification: {
        patientIdentifier: 'ADA-6101'
      },
      request: {
        functionalLimitation: '',
        requestedAccommodation: '',
        affectsEssentialFunctions: ''
      },
      review: {
        interactiveDialogueHeld: '',
        undueHardshipClaimed: '',
        confidentialFileSeparated: ''
      },
      note: {
        clinicalNotes: 'Agreed for 6-month trial with 60-day check-in.'
      }
    }
  }
];

describe('United States ADA Workplace Accommodation Request scoring engine', () => {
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
