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
  dvla: {
    licenceGroup: '',
    insulinOrSulphonylurea: '',
    severeHypoPast12Months: '',
    impairedHypoAwareness: '',
    glucoseMonitoringCompliant: '',
    visualOrNeuropathyComplication: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'meets-standards-group1',
    description: 'Group 1 diet-controlled T2DM with zero hypos and full awareness.',
    state: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: 'group-1',
        insulinOrSulphonylurea: 'diet-or-non-hypo',
        severeHypoPast12Months: 'none',
        impairedHypoAwareness: 'no',
        glucoseMonitoringCompliant: 'yes',
        visualOrNeuropathyComplication: 'no'
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  },
  {
    name: 'notify-group2-one-hypo',
    description:
      'Group 2 driver on sulphonylurea with 1 severe hypo in 12 months \u2014 Group 2 bar flag.',
    state: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: 'group-2',
        insulinOrSulphonylurea: 'sulphonylurea',
        severeHypoPast12Months: 'one-episode',
        impairedHypoAwareness: 'no',
        glucoseMonitoringCompliant: 'yes',
        visualOrNeuropathyComplication: 'no'
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  },
  {
    name: 'must-not-drive-impaired-awareness',
    description:
      'Insulin-treated driver with >=2 severe hypos, impaired awareness, non-compliant testing, and retinopathy.',
    state: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: 'group-1',
        insulinOrSulphonylurea: 'insulin',
        severeHypoPast12Months: 'two-or-more-awake',
        impairedHypoAwareness: 'yes',
        glucoseMonitoringCompliant: 'no',
        visualOrNeuropathyComplication: 'yes'
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All DIAB1 items blank \u2014 withheld fitness clearance.',
    state: {
      context: {
        clinicianName: 'Dr A. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T11:00',
        careSetting: 'primary-care'
      },
      identification: {
        patientIdentifier: 'DVLA-6201'
      },
      dvla: {
        licenceGroup: '',
        insulinOrSulphonylurea: '',
        severeHypoPast12Months: '',
        impairedHypoAwareness: '',
        glucoseMonitoringCompliant: '',
        visualOrNeuropathyComplication: ''
      },
      note: {
        clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'meets-standards-group1': ['meets-dvla-standards', 0],
  'notify-group2-one-hypo': ['must-not-drive-notify-dvla', 4],
  'must-not-drive-impaired-awareness': ['must-not-drive-notify-dvla', 13],
  'incomplete-blank': ['', null]
};

describe('UK DVLA DIAB1 Form — Diabetes Medical Fitness to Drive scoring engine', () => {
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

describe('audit 2026-12-31 cases', () => {
  const cases = [
    {
      name: 'diet-or-metformin-not-testing',
      state: {
        context: {
          clinicianName: 'Dr A. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'DVLA-6201'
        },
        dvla: {
          licenceGroup: 'group-1',
          insulinOrSulphonylurea: 'diet-or-non-hypo',
          severeHypoPast12Months: 'none',
          impairedHypoAwareness: 'no',
          glucoseMonitoringCompliant: 'no',
          visualOrNeuropathyComplication: 'no'
        },
        note: {
          clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
        }
      },
      expect: {
        riskBand: 'meets-dvla-standards'
      },
      flags: [],
      noflags: ['F-DIAB1-MON-001']
    },
    {
      name: 'group1-sulphonylurea-not-testing',
      state: {
        context: {
          clinicianName: 'Dr A. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'DVLA-6201'
        },
        dvla: {
          licenceGroup: 'group-1',
          insulinOrSulphonylurea: 'sulphonylurea',
          severeHypoPast12Months: 'none',
          impairedHypoAwareness: 'no',
          glucoseMonitoringCompliant: 'no',
          visualOrNeuropathyComplication: 'no'
        },
        note: {
          clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
        }
      },
      expect: {
        riskBand: 'meets-dvla-standards'
      },
      flags: ['F-DIAB1-MON-001'],
      noflags: []
    },
    {
      name: 'notify-group2-one-hypo',
      state: {
        context: {
          clinicianName: 'Dr A. Patel',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T11:00',
          careSetting: 'primary-care'
        },
        identification: {
          patientIdentifier: 'DVLA-6201'
        },
        dvla: {
          licenceGroup: 'group-2',
          insulinOrSulphonylurea: 'sulphonylurea',
          severeHypoPast12Months: 'one-episode',
          impairedHypoAwareness: 'no',
          glucoseMonitoringCompliant: 'yes',
          visualOrNeuropathyComplication: 'no'
        },
        note: {
          clinicalNotes: 'Diet/metformin-controlled T2DM, full hypo awareness.'
        }
      },
      expect: {
        riskBand: 'must-not-drive-notify-dvla'
      },
      flags: [],
      noflags: []
    }
  ];

  it.each(cases)('$name', ({ state, expect: wanted, flags, noflags }) => {
    const result = calculateGrade(state as never) as unknown as Record<string, unknown>;
    const raised = (result.flaggedIssues ?? result.flags ?? []) as {
      id?: string;
      flagId?: string;
    }[];
    const ids = raised.map((f) => f.id ?? f.flagId);
    expect(result).toMatchObject(wanted);
    for (const id of flags) expect(ids).toContain(id);
    for (const id of noflags) expect(ids).not.toContain(id);
  });
});
