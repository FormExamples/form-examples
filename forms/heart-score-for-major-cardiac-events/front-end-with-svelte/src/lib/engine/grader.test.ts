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
  heart: {
    history: '',
    ecg: '',
    ageBand: '',
    riskFactors: '',
    troponin: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description:
      'Young patient with atypical pain, normal ECG and normal troponin \u2014 HEART 0, low risk.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'slightly-suspicious',
        ecg: 'normal',
        ageBand: 'under-45',
        riskFactors: 'none',
        troponin: 'normal'
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  },
  {
    name: 'moderate-risk-5',
    description:
      '55-year-old with moderately suspicious pain, nonspecific ECG, 2 risk factors, mild troponin rise \u2014 HEART 5.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'moderately-suspicious',
        ecg: 'nonspecific-repolarisation',
        ageBand: '45-to-64',
        riskFactors: 'one-to-two',
        troponin: 'one-to-three-x-uln'
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  },
  {
    name: 'high-risk-10',
    description:
      '72-year-old with typical angina, ST depression, known CAD, and troponin >3x ULN \u2014 HEART 10, high risk.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'highly-suspicious',
        ecg: 'significant-st-deviation',
        ageBand: '65-or-older',
        riskFactors: 'three-or-atherosclerosis',
        troponin: 'over-three-x-uln'
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  },
  {
    name: 'incomplete-missing-troponin',
    description:
      'Troponin pending on otherwise low-risk history \u2014 low-risk band withheld until troponin returns.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: 'slightly-suspicious',
        ecg: 'normal',
        ageBand: 'under-45',
        riskFactors: 'none',
        troponin: ''
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All five HEART domains unanswered \u2014 withheld band and incomplete flag.',
    state: {
      context: {
        clinicianName: 'Dr J. Patel',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T12:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'ED-8101'
      },
      heart: {
        history: '',
        ecg: '',
        ageBand: '',
        riskFactors: '',
        troponin: ''
      },
      note: {
        clinicalNotes: 'Atypical pleuritic chest discomfort.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk', 0],
  'moderate-risk-5': ['moderate-risk', 5],
  'high-risk-10': ['high-risk', 10],
  'incomplete-missing-troponin': ['', null],
  'incomplete-blank': ['', null]
};

describe('HEART Score for Major Cardiac Events scoring engine', () => {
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
