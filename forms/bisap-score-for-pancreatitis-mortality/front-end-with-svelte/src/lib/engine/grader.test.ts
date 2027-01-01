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
  bisap: {
    bunElevated: '',
    impairedMentalStatus: '',
    sirsCriteriaMet: '',
    ageOver60: '',
    pleuralEffusion: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Zero BISAP criteria \u2014 low predicted mortality.',
    state: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: 'no',
        impairedMentalStatus: 'no',
        sirsCriteriaMet: 'no',
        ageOver60: 'no',
        pleuralEffusion: 'no'
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  },
  {
    name: 'moderate-risk-2',
    description: 'SIRS and age > 60 \u2014 BISAP 2, moderate risk.',
    state: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: 'no',
        impairedMentalStatus: 'no',
        sirsCriteriaMet: 'yes',
        ageOver60: 'yes',
        pleuralEffusion: 'no'
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  },
  {
    name: 'high-risk-5',
    description:
      'All five BISAP criteria present including impaired mental status and pleural effusion \u2014 BISAP 5, ICU escalation.',
    state: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: 'yes',
        impairedMentalStatus: 'yes',
        sirsCriteriaMet: 'yes',
        ageOver60: 'yes',
        pleuralEffusion: 'yes'
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All BISAP criteria blank \u2014 withheld low-risk classification.',
    state: {
      context: {
        clinicianName: 'Dr P. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PAN-9501'
      },
      bisap: {
        bunElevated: '',
        impairedMentalStatus: '',
        sirsCriteriaMet: '',
        ageOver60: '',
        pleuralEffusion: ''
      },
      note: {
        clinicalNotes: 'Mild gallstone pancreatitis, alert and well perfused.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-mortality-risk', 0],
  'moderate-risk-2': ['moderate-risk', 2],
  'high-risk-5': ['high-mortality-risk', 5],
  'incomplete-blank': ['', null]
};

describe('BISAP Score for Acute Pancreatitis Mortality scoring engine', () => {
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
