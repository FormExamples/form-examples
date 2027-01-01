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
  highRisk: {
    age65OrOlder: '',
    dangerousMechanism: '',
    paraesthesiasInExtremities: ''
  },
  lowRisk: {
    simpleRearEndMvc: '',
    sittingPositionInEd: '',
    ambulatoryAtAnyTime: '',
    delayedOnsetNeckPain: '',
    absenceMidlineTenderness: ''
  },
  rotation: {
    canRotate45Degrees: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'clear-no-imaging',
    description:
      'Low-speed rear-end MVC, no high-risk factors, ambulatory, able to rotate 45 deg \u2014 clear without imaging.',
    state: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'no',
        dangerousMechanism: 'no',
        paraesthesiasInExtremities: 'no'
      },
      lowRisk: {
        simpleRearEndMvc: 'yes',
        sittingPositionInEd: 'yes',
        ambulatoryAtAnyTime: 'yes',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'yes'
      },
      rotation: {
        canRotate45Degrees: 'yes'
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    name: 'imaging-high-risk-neuro',
    description:
      '70-year-old after fall down stairs with hand paraesthesias \u2014 immediate imaging + neurological flag.',
    state: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'yes',
        dangerousMechanism: 'yes',
        paraesthesiasInExtremities: 'yes'
      },
      lowRisk: {
        simpleRearEndMvc: 'yes',
        sittingPositionInEd: 'yes',
        ambulatoryAtAnyTime: 'yes',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'yes'
      },
      rotation: {
        canRotate45Degrees: 'yes'
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    name: 'imaging-no-low-risk',
    description:
      'No high-risk factors, but zero low-risk factors present \u2014 imaging indicated without ROM test.',
    state: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'no',
        dangerousMechanism: 'no',
        paraesthesiasInExtremities: 'no'
      },
      lowRisk: {
        simpleRearEndMvc: 'no',
        sittingPositionInEd: 'no',
        ambulatoryAtAnyTime: 'no',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'no'
      },
      rotation: {
        canRotate45Degrees: ''
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    name: 'imaging-failed-rotation',
    description:
      'Low-risk factor present, but unable to rotate 45 degrees \u2014 imaging indicated.',
    state: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'no',
        dangerousMechanism: 'no',
        paraesthesiasInExtremities: 'no'
      },
      lowRisk: {
        simpleRearEndMvc: 'yes',
        sittingPositionInEd: 'yes',
        ambulatoryAtAnyTime: 'yes',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'yes'
      },
      rotation: {
        canRotate45Degrees: 'no'
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    name: 'incomplete-missing-rotation',
    description: 'Low-risk factor present, rotation not yet tested \u2014 withheld clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: 'no',
        dangerousMechanism: 'no',
        paraesthesiasInExtremities: 'no'
      },
      lowRisk: {
        simpleRearEndMvc: 'yes',
        sittingPositionInEd: 'yes',
        ambulatoryAtAnyTime: 'yes',
        delayedOnsetNeckPain: 'no',
        absenceMidlineTenderness: 'yes'
      },
      rotation: {
        canRotate45Degrees: ''
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All criteria blank \u2014 withheld clearance and incomplete flag.',
    state: {
      context: {
        clinicianName: 'Dr R. Singh',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T15:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8301'
      },
      highRisk: {
        age65OrOlder: '',
        dangerousMechanism: '',
        paraesthesiasInExtremities: ''
      },
      lowRisk: {
        simpleRearEndMvc: '',
        sittingPositionInEd: '',
        ambulatoryAtAnyTime: '',
        delayedOnsetNeckPain: '',
        absenceMidlineTenderness: ''
      },
      rotation: {
        canRotate45Degrees: ''
      },
      note: {
        clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'clear-no-imaging': ['no-imaging-indicated', 0],
  'imaging-high-risk-neuro': ['imaging-indicated', 6],
  'imaging-no-low-risk': ['imaging-indicated', 1],
  'imaging-failed-rotation': ['imaging-indicated', 1],
  'incomplete-missing-rotation': ['', null],
  'incomplete-blank': ['', null]
};

describe('Canadian C-Spine Rule scoring engine', () => {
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
      name: 'clear-no-imaging',
      state: {
        context: {
          clinicianName: 'Dr R. Singh',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T15:00',
          careSetting: 'emergency-department'
        },
        identification: {
          patientIdentifier: 'ED-8301'
        },
        highRisk: {
          age65OrOlder: 'no',
          dangerousMechanism: 'no',
          paraesthesiasInExtremities: 'no'
        },
        lowRisk: {
          simpleRearEndMvc: 'yes',
          sittingPositionInEd: 'yes',
          ambulatoryAtAnyTime: 'yes',
          delayedOnsetNeckPain: 'no',
          absenceMidlineTenderness: 'yes'
        },
        rotation: {
          canRotate45Degrees: 'yes'
        },
        note: {
          clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
        }
      },
      expect: {
        riskBand: 'no-imaging-indicated'
      },
      flags: ['F-CCR-EXCL-001'],
      noflags: []
    },
    {
      name: 'imaging-high-risk-neuro',
      state: {
        context: {
          clinicianName: 'Dr R. Singh',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T15:00',
          careSetting: 'emergency-department'
        },
        identification: {
          patientIdentifier: 'ED-8301'
        },
        highRisk: {
          age65OrOlder: 'yes',
          dangerousMechanism: 'yes',
          paraesthesiasInExtremities: 'yes'
        },
        lowRisk: {
          simpleRearEndMvc: 'yes',
          sittingPositionInEd: 'yes',
          ambulatoryAtAnyTime: 'yes',
          delayedOnsetNeckPain: 'no',
          absenceMidlineTenderness: 'yes'
        },
        rotation: {
          canRotate45Degrees: 'yes'
        },
        note: {
          clinicalNotes: 'Alert GCS 15, pain-free 45 deg bilateral rotation.'
        }
      },
      expect: {
        riskBand: 'imaging-indicated'
      },
      flags: [],
      noflags: ['F-CCR-EXCL-001']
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
