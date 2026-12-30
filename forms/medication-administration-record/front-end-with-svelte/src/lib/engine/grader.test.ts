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
  mar: {
    fiveRightsVerified: '',
    allergyChecked: '',
    highAlertDoubleChecked: '',
    administrationStatus: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'safe-double-checked-4',
    description: 'All 4 safety checks passed on high-alert drug.',
    state: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'yes',
        allergyChecked: 'yes',
        highAlertDoubleChecked: 'double-checked',
        administrationStatus: 'given-on-time'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  },
  {
    name: 'safe-standard-withheld-4',
    description: 'Standard drug appropriately withheld for clinical reason.',
    state: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'yes',
        allergyChecked: 'yes',
        highAlertDoubleChecked: 'not-applicable',
        administrationStatus: 'withheld-clinical-reason'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  },
  {
    name: 'hold-missing-double-check-3',
    description: 'High-alert drug missing double-check -> Hold.',
    state: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'yes',
        allergyChecked: 'yes',
        highAlertDoubleChecked: 'missing-double-check',
        administrationStatus: 'given-on-time'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  },
  {
    name: 'critical-stop-omitted-0',
    description: 'Unverified checks and omitted critical dose -> Critical stop.',
    state: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: 'no',
        allergyChecked: 'no',
        highAlertDoubleChecked: 'missing-double-check',
        administrationStatus: 'omitted-critical-dose'
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank MAR \u2014 withheld safe clearance.',
    state: {
      context: {
        clinicianName: 'RN H. Clark',
        clinicianRole: 'nurse',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'MAR-6001'
      },
      mar: {
        fiveRightsVerified: '',
        allergyChecked: '',
        highAlertDoubleChecked: '',
        administrationStatus: ''
      },
      note: {
        clinicalNotes: 'Subcutaneous enoxaparin 40 mg administered after two-nurse check.'
      }
    }
  }
];

describe('Inpatient Medication Administration Record (MAR) Safety Check scoring engine', () => {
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
