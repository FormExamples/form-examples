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
  cpot: {
    facialExpression: '',
    bodyMovements: '',
    muscleTension: '',
    ventilatorOrVocalization: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'comfortable-0',
    description: 'Relaxed and tolerating ventilator \u2014 CPOT 0.',
    state: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '0',
        bodyMovements: '0',
        muscleTension: '0',
        ventilatorOrVocalization: '0'
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  },
  {
    name: 'significant-pain-4',
    description: 'Tense face, protective movement, tense muscles, coughing \u2014 CPOT 4.',
    state: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '1',
        bodyMovements: '1',
        muscleTension: '1',
        ventilatorOrVocalization: '1'
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  },
  {
    name: 'severe-pain-8',
    description: 'Grimacing, thrashing, rigid, fighting ventilator \u2014 CPOT 8.',
    state: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '2',
        bodyMovements: '2',
        muscleTension: '2',
        ventilatorOrVocalization: '2'
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'All four CPOT domains unanswered \u2014 withheld band.',
    state: {
      context: {
        clinicianName: 'ICU Nurse M. Cruz',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T11:30',
        careSetting: 'icu'
      },
      identification: {
        patientIdentifier: 'ICU-1401'
      },
      cpot: {
        facialExpression: '',
        bodyMovements: '',
        muscleTension: '',
        ventilatorOrVocalization: ''
      },
      note: {
        clinicalNotes: 'Synchronized with ventilator on fentanyl infusion.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'comfortable-0': ['no-significant-pain', 0],
  'significant-pain-4': ['significant-pain', 4],
  'severe-pain-8': ['severe-pain', 8],
  'incomplete-blank': ['', null]
};

describe('Critical-Care Pain Observation Tool (CPOT) scoring engine', () => {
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
