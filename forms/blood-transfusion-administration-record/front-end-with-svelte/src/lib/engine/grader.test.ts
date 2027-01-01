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
    patientIdentifier: '',
    componentType: '',
    unitDonationNumber: ''
  },
  checks: {
    twoPersonIdVerified: '',
    bloodGroupCompatibilityChecked: '',
    expiryAndVisualIntegrityOk: '',
    specialRequirementsChecked: '',
    informedConsentDocumented: ''
  },
  monitoring: {
    baselineObsRecorded: '',
    fifteenMinObsRecorded: '',
    withinFourHourWindow: '',
    reactionSeverity: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'safe-completed',
    description: 'All bedside checks verified, 15-min obs recorded, no reaction.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'yes',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'yes',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'yes',
        reactionSeverity: 'none'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  },
  {
    name: 'mild-febrile-reaction',
    description: 'Mild febrile reaction with 4-hour window breach \u2014 pause and review.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'yes',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'yes',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'no',
        reactionSeverity: 'mild-febrile-allergic'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  },
  {
    name: 'do-not-transfuse-check-failed',
    description: 'ABO compatibility and baseline obs failed \u2014 DO NOT TRANSFUSE.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'no',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'no',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'yes',
        reactionSeverity: 'none'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  },
  {
    name: 'stop-severe-reaction',
    description: 'Severe acute transfusion reaction (hypotension/rigors) \u2014 STOP immediately.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: 'yes',
        bloodGroupCompatibilityChecked: 'yes',
        expiryAndVisualIntegrityOk: 'yes',
        specialRequirementsChecked: 'yes',
        informedConsentDocumented: 'yes'
      },
      monitoring: {
        baselineObsRecorded: 'yes',
        fifteenMinObsRecorded: 'yes',
        withinFourHourWindow: 'yes',
        reactionSeverity: 'severe-or-anaphylaxis'
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Bedside checks blank \u2014 withheld safe-completed clearance.',
    state: {
      context: {
        clinicianName: 'RN K. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'BT-4101',
        componentType: 'red-cells',
        unitDonationNumber: 'G051226123456'
      },
      checks: {
        twoPersonIdVerified: '',
        bloodGroupCompatibilityChecked: '',
        expiryAndVisualIntegrityOk: '',
        specialRequirementsChecked: '',
        informedConsentDocumented: ''
      },
      monitoring: {
        baselineObsRecorded: '',
        fifteenMinObsRecorded: '',
        withinFourHourWindow: '',
        reactionSeverity: ''
      },
      note: {
        clinicalNotes: '1 unit O RhD-positive RBC transfused over 2.5 hours without incident.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'safe-completed': ['safe-completed', 0],
  'mild-febrile-reaction': ['pause-clinical-review', 2],
  'do-not-transfuse-check-failed': ['do-not-transfuse', 6],
  'stop-severe-reaction': ['stop-emergency-reaction', 5],
  'incomplete-blank': ['', null]
};

describe('Blood Transfusion Administration Record scoring engine', () => {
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

describe('monitoring gaps and traceability are never safe-completed', () => {
  const safe = personas[0]!.state;
  const grade = (identification: object, monitoring: object) =>
    calculateGrade({
      ...safe,
      identification: { ...safe.identification, ...identification },
      monitoring: { ...safe.monitoring, ...monitoring }
    } as never);

  it('pauses for review when the 15-minute observations were not recorded', () => {
    const result = grade({}, { fifteenMinObsRecorded: 'no', withinFourHourWindow: '' });
    expect(result.riskBand).toBe('pause-clinical-review');
    expect(result.score).toBe(2);
    expect(result.missingItems).toEqual(['4-hour administration window']);
    expect((result.flaggedIssues ?? []).map((f) => [f.id, f.priority])).toEqual([
      ['F-BT-OBS15-001', 'medium'],
      ['F-INCOMPLETE-001', 'low']
    ]);
  });

  it('pauses for review when the 4-hour window was exceeded', () => {
    const result = grade({}, { withinFourHourWindow: 'no' });
    expect(result.riskBand).toBe('pause-clinical-review');
    expect(result.complete).toBe(true);
  });

  it('withholds safe-completed without a unit number or component type', () => {
    for (const [identification, item] of [
      [{ unitDonationNumber: '' }, 'unit donation number'],
      [{ componentType: '' }, 'blood component type']
    ] as const) {
      const result = grade(identification, {});
      expect(result.riskBand).toBe('');
      expect(result.score).toBe(null);
      expect(result.missingItems).toEqual([item]);
    }
  });

  it('still calls a traceable, fully monitored transfusion safe-completed', () => {
    expect(grade({}, {}).riskBand).toBe('safe-completed');
  });
});
