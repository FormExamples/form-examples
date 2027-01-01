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
  rec: {
    activity: '',
    respiration: '',
    circulation: '',
    consciousness: '',
    oxygenSaturation: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'ready-score-10',
    description: 'Fully recovered across all 5 domains \u2014 Aldrete 10.',
    state: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '2',
        respiration: '2',
        circulation: '2',
        consciousness: '2',
        oxygenSaturation: '2'
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  },
  {
    name: 'continue-monitoring-8',
    description: 'Arousable on calling and needs O2 for SpO2 >90% \u2014 Aldrete 8.',
    state: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '2',
        respiration: '2',
        circulation: '2',
        consciousness: '1',
        oxygenSaturation: '1'
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  },
  {
    name: 'urgent-review-zero',
    description: 'Apnoeic and unresponsive \u2014 Aldrete 0 with zero-domain bar flag.',
    state: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '0',
        respiration: '0',
        circulation: '0',
        consciousness: '0',
        oxygenSaturation: '0'
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All domains blank \u2014 withheld discharge clearance.',
    state: {
      context: {
        clinicianName: 'RN H. Patel',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T14:00',
        careSetting: 'pacu'
      },
      identification: {
        patientIdentifier: 'PAC-3401'
      },
      rec: {
        activity: '',
        respiration: '',
        circulation: '',
        consciousness: '',
        oxygenSaturation: ''
      },
      note: {
        clinicalNotes: 'Pain 2/10, no PONV, SpO2 98% on room air.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'ready-score-10': ['ready-for-pacu-discharge', 10],
  'continue-monitoring-8': ['continue-pacu-monitoring', 8],
  'urgent-review-zero': ['urgent-anaesthetic-review', 0],
  'incomplete-blank': ['', null]
};

describe('Modified Aldrete Post-Anaesthesia Recovery Score scoring engine', () => {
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
