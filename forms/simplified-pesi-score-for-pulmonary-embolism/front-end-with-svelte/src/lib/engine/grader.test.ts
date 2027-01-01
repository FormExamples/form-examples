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
  spesi: {
    ageOver80: '',
    historyOfCancer: '',
    chronicCardiopulmonaryDisease: '',
    heartRate110OrMore: '',
    systolicBpUnder100: '',
    spo2Under90: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Zero sPESI criteria met \u2014 low 30-day mortality risk, outpatient candidate.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T18:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PE-9301'
      },
      spesi: {
        ageOver80: 'no',
        historyOfCancer: 'no',
        chronicCardiopulmonaryDisease: 'no',
        heartRate110OrMore: 'no',
        systolicBpUnder100: 'no',
        spo2Under90: 'no'
      },
      note: {
        clinicalNotes: 'Confirmed subsegmental PE on CTPA, stable on room air.'
      }
    }
  },
  {
    name: 'high-risk-all-6',
    description:
      'All six sPESI criteria met including hypotension and hypoxaemia \u2014 high risk with shock & hypoxia flags.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T18:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PE-9301'
      },
      spesi: {
        ageOver80: 'yes',
        historyOfCancer: 'yes',
        chronicCardiopulmonaryDisease: 'yes',
        heartRate110OrMore: 'yes',
        systolicBpUnder100: 'yes',
        spo2Under90: 'yes'
      },
      note: {
        clinicalNotes: 'Confirmed subsegmental PE on CTPA, stable on room air.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Unanswered sPESI items \u2014 withheld low-risk classification.',
    state: {
      context: {
        clinicianName: 'Dr E. Brooks',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T18:00',
        careSetting: 'emergency-department'
      },
      identification: {
        patientIdentifier: 'PE-9301'
      },
      spesi: {
        ageOver80: '',
        historyOfCancer: '',
        chronicCardiopulmonaryDisease: '',
        heartRate110OrMore: '',
        systolicBpUnder100: '',
        spo2Under90: ''
      },
      note: {
        clinicalNotes: 'Confirmed subsegmental PE on CTPA, stable on room air.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-risk', 0],
  'high-risk-all-6': ['high-risk', 6],
  'incomplete-blank': ['', null]
};

describe('Simplified PESI (sPESI) Score for Pulmonary Embolism scoring engine', () => {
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
