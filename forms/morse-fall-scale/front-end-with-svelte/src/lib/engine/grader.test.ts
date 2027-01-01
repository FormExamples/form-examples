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
  mfs: {
    historyOfFalling: '',
    secondaryDiagnosis: '',
    ambulatoryAid: '',
    ivOrHeparinLock: '',
    gait: '',
    mentalStatus: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-0',
    description: 'Morse 0 \u2014 low fall risk.',
    state: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '0',
        secondaryDiagnosis: '0',
        ambulatoryAid: '0',
        ivOrHeparinLock: '0',
        gait: '0',
        mentalStatus: '0'
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  },
  {
    name: 'moderate-risk-40',
    description: 'Morse 40 \u2014 secondary dx (+15), walker (+15), weak gait (+10).',
    state: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '0',
        secondaryDiagnosis: '15',
        ambulatoryAid: '15',
        ivOrHeparinLock: '0',
        gait: '10',
        mentalStatus: '0'
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  },
  {
    name: 'high-risk-125',
    description: 'Morse 125 \u2014 maximum fall risk across all 6 items.',
    state: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '25',
        secondaryDiagnosis: '15',
        ambulatoryAid: '30',
        ivOrHeparinLock: '20',
        gait: '20',
        mentalStatus: '15'
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank Morse Fall Scale \u2014 withheld low-risk clearance.',
    state: {
      context: {
        clinicianName: 'RN P. Adams',
        clinicianRole: 'nurse-practitioner',
        assessedAt: '2026-08-22T08:00',
        careSetting: 'inpatient-ward'
      },
      identification: {
        patientIdentifier: 'FAL-5801'
      },
      mfs: {
        historyOfFalling: '',
        secondaryDiagnosis: '',
        ambulatoryAid: '',
        ivOrHeparinLock: '',
        gait: '',
        mentalStatus: ''
      },
      note: {
        clinicalNotes: 'Mobilizing independently, oriented.'
      }
    }
  }
];

// Each persona's band and score. Change one only when the scoring rule changes.
const expected: Record<string, unknown[]> = {
  'low-risk-0': ['low-fall-risk', 0],
  'moderate-risk-40': ['moderate-fall-risk', 40],
  'high-risk-125': ['high-fall-risk', 125],
  'incomplete-blank': ['', null]
};

describe('Morse Fall Scale (Inpatient Fall Risk) scoring engine', () => {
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
