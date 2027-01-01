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
  sbar: {
    situation: '',
    background: '',
    assessment: '',
    recommendation: ''
  },
  escalation: {
    urgencyLevel: '',
    readBackConfirmed: '',
    criticalResultsPending: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'routine-complete',
    description: 'All 4 SBAR sections complete with closed-loop read-back and no pending results.',
    state: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
        background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
        assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
        recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
      },
      escalation: {
        urgencyLevel: 'routine-shift-handover',
        readBackConfirmed: 'yes',
        criticalResultsPending: 'no'
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  },
  {
    name: 'urgent-missing-readback-pending',
    description:
      'Urgent 30-min escalation with pending critical results and unconfirmed read-back.',
    state: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
        background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
        assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
        recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
      },
      escalation: {
        urgencyLevel: 'urgent-within-30m',
        readBackConfirmed: 'no',
        criticalResultsPending: 'yes'
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  },
  {
    name: 'immediate-escalation',
    description: 'Acute deterioration requiring immediate bedside review.',
    state: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
        background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
        assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
        recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
      },
      escalation: {
        urgencyLevel: 'immediate-emergency',
        readBackConfirmed: 'yes',
        criticalResultsPending: 'no'
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank SBAR sections and urgency \u2014 withheld routine-complete status.',
    state: {
      context: {
        clinicianName: 'Dr J. Evans',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T20:30',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'SBR-4301'
      },
      sbar: {
        situation: '',
        background: '',
        assessment: '',
        recommendation: ''
      },
      escalation: {
        urgencyLevel: '',
        readBackConfirmed: '',
        criticalResultsPending: ''
      },
      note: {
        clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'routine-complete': ['routine-complete', 4],
  'urgent-missing-readback-pending': ['urgent-handover', 4],
  'immediate-escalation': ['immediate-escalation', 4],
  'incomplete-blank': ['', null]
};

describe('SBAR Clinical Handover & Escalation scoring engine', () => {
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
      name: 'routine-without-read-back',
      state: {
        context: {
          clinicianName: 'Dr J. Evans',
          clinicianRole: 'doctor',
          assessedAt: '2026-08-22T20:30',
          careSetting: 'inpatient-ward'
        },
        identification: {
          patientIdentifier: 'SBR-4301'
        },
        sbar: {
          situation: 'Handover of stable 68M on Ward 4B post-pneumonia treatment.',
          background: 'Admitted 3 days ago with CAP (CURB-65 2); afebrile 24h on oral amoxicillin.',
          assessment: 'NEWS2 0, clinically improving, SpO2 97% on room air.',
          recommendation: 'Continue oral antibiotics; review discharge home tomorrow morning.'
        },
        escalation: {
          urgencyLevel: 'routine-shift-handover',
          readBackConfirmed: 'no',
          criticalResultsPending: 'no'
        },
        note: {
          clinicalNotes: 'Handed over to night SHO Dr K. Patel.'
        }
      },
      expect: {
        riskBand: ''
      },
      flags: ['F-SBAR-READBACK-001'],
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
