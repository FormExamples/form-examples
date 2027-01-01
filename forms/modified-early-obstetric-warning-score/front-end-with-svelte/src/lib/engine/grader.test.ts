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
    gestationPhase: ''
  },
  obs: {
    respiratoryRate: null,
    oxygenSaturation: null,
    temperatureC: null,
    heartRate: null,
    systolicBp: null,
    diastolicBp: null
  },
  neuro: {
    neuroResponse: ''
  },
  obstetric: {
    proteinuria: '',
    painScore: '',
    lochiaAbnormal: '',
    looksUnwell: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'routine-green',
    description: 'All maternal vital signs and obstetric checks in normal green zone.',
    state: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 16,
        oxygenSaturation: 99,
        temperatureC: 36.7,
        heartRate: 82,
        systolicBp: 118,
        diastolicBp: 74
      },
      neuro: {
        neuroResponse: 'alert'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    name: 'single-yellow-tachycardia',
    description: 'Single YELLOW trigger (HR 108 bpm) \u2014 repeat observations in 30 minutes.',
    state: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 16,
        oxygenSaturation: 99,
        temperatureC: 36.7,
        heartRate: 108,
        systolicBp: 118,
        diastolicBp: 74
      },
      neuro: {
        neuroResponse: 'alert'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    name: 'two-yellow-preeclampsia',
    description:
      'BP 154/94 with ++ proteinuria \u2014 multiple YELLOW triggers escalating to urgent obstetric review.',
    state: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 22,
        oxygenSaturation: 99,
        temperatureC: 37.6,
        heartRate: 82,
        systolicBp: 154,
        diastolicBp: 94
      },
      neuro: {
        neuroResponse: 'voice'
      },
      obstetric: {
        proteinuria: '2-plus-or-more',
        painScore: '2-3-severe',
        lochiaAbnormal: 'yes',
        looksUnwell: 'yes'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    name: 'single-red-severe-htn',
    description:
      'Severe hypertension (168/108 mmHg) \u2014 RED trigger + severe hypertension flag.',
    state: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 16,
        oxygenSaturation: 99,
        temperatureC: 36.7,
        heartRate: 82,
        systolicBp: 168,
        diastolicBp: 108
      },
      neuro: {
        neuroResponse: 'alert'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    name: 'emergency-sepsis-collapse',
    description:
      'Maternal sepsis with pyrexia 38.9 C, RR 32, SpO2 92%, HR 132, BP 84/52, responsive only to pain \u2014 emergency 2222.',
    state: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: 32,
        oxygenSaturation: 92,
        temperatureC: 38.9,
        heartRate: 132,
        systolicBp: 84,
        diastolicBp: 52
      },
      neuro: {
        neuroResponse: 'pain'
      },
      obstetric: {
        proteinuria: 'none-or-trace',
        painScore: '0-1-mild',
        lochiaAbnormal: 'no',
        looksUnwell: 'no'
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  },
  {
    name: 'incomplete-missing-obs',
    description: 'Missing vital signs \u2014 withheld routine band and incomplete-assessment flag.',
    state: {
      context: {
        clinicianName: 'Midwife A. Patel',
        clinicianRole: 'midwife',
        assessedAt: '2026-08-22T09:00',
        careSetting: 'antenatal-ward'
      },
      identification: {
        patientIdentifier: 'NHS-4401',
        gestationPhase: 'antenatal'
      },
      obs: {
        respiratoryRate: null,
        oxygenSaturation: null,
        temperatureC: null,
        heartRate: null,
        systolicBp: null,
        diastolicBp: null
      },
      neuro: {
        neuroResponse: ''
      },
      obstetric: {
        proteinuria: '',
        painScore: '',
        lochiaAbnormal: '',
        looksUnwell: ''
      },
      note: {
        clinicalNotes: 'Comfortable and normotensive.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'routine-green': ['routine', 0],
  'single-yellow-tachycardia': ['repeat-observations', 1],
  'two-yellow-preeclampsia': ['urgent-review', 9],
  'single-red-severe-htn': ['emergency', 4],
  'emergency-sepsis-collapse': ['emergency', 12],
  'incomplete-missing-obs': ['', null]
};

describe('Modified Early Obstetric Warning Score (MEOWS) scoring engine', () => {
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
      name: 'systolic-92',
      state: {
        context: {
          clinicianName: 'Midwife A. Patel',
          clinicianRole: 'midwife',
          assessedAt: '2026-08-22T09:00',
          careSetting: 'antenatal-ward'
        },
        identification: {
          patientIdentifier: 'NHS-4401',
          gestationPhase: 'antenatal'
        },
        obs: {
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperatureC: 36.7,
          heartRate: 82,
          systolicBp: 92,
          diastolicBp: 50
        },
        neuro: {
          neuroResponse: 'alert'
        },
        obstetric: {
          proteinuria: 'none-or-trace',
          painScore: '0-1-mild',
          lochiaAbnormal: 'no',
          looksUnwell: 'no'
        },
        note: {
          clinicalNotes: 'Comfortable and normotensive.'
        }
      },
      expect: {
        riskBand: 'repeat-observations'
      },
      flags: ['F-MEOWS-YELLOW-001'],
      noflags: []
    },
    {
      name: 'lochia-unanswered',
      state: {
        context: {
          clinicianName: 'Midwife A. Patel',
          clinicianRole: 'midwife',
          assessedAt: '2026-08-22T09:00',
          careSetting: 'antenatal-ward'
        },
        identification: {
          patientIdentifier: 'NHS-4401',
          gestationPhase: 'antenatal'
        },
        obs: {
          respiratoryRate: 16,
          oxygenSaturation: 99,
          temperatureC: 36.7,
          heartRate: 82,
          systolicBp: 118,
          diastolicBp: 74
        },
        neuro: {
          neuroResponse: 'alert'
        },
        obstetric: {
          proteinuria: 'none-or-trace',
          painScore: '0-1-mild',
          lochiaAbnormal: '',
          looksUnwell: 'no'
        },
        note: {
          clinicalNotes: 'Comfortable and normotensive.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-INCOMPLETE-001'],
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
