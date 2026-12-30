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
  dols: {
    lacksCapacityForCare: '',
    continuousSupervision: '',
    notFreeToLeave: '',
    alreadyDeprivedUrgent: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'not-triggered-0',
    description: 'Has capacity and free to leave \u2014 DoLS not triggered.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'no',
        continuousSupervision: 'no',
        notFreeToLeave: 'no',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'unlawful-restriction-with-capacity',
    description: 'Has capacity yet prevented from leaving \u2014 unlawful restriction warning.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'no',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'standard-dols-6',
    description: 'Planned care-home transfer meeting acid test \u2014 Standard DoLS Form 1.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'yes',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'no'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'urgent-plus-standard-8',
    description: 'Acid test met on acute ward right now \u2014 7-day Urgent + Standard DoLS.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: 'yes',
        continuousSupervision: 'yes',
        notFreeToLeave: 'yes',
        alreadyDeprivedUrgent: 'yes'
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank DoLS screen \u2014 withheld clearance.',
    state: {
      context: {
        clinicianName: 'Dr C. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'acute-hospital'
      },
      identification: {
        patientIdentifier: 'DOL-6501'
      },
      dols: {
        lacksCapacityForCare: '',
        continuousSupervision: '',
        notFreeToLeave: '',
        alreadyDeprivedUrgent: ''
      },
      note: {
        clinicalNotes: 'Patient has full capacity and is free to leave.'
      }
    }
  }
];

describe('UK Deprivation of Liberty Safeguards (DoLS Form 1) Request scoring engine', () => {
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
