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
  mascc: {
    burdenOfIllness: '',
    noHypotension: '',
    noCopd: '',
    solidTumourOrNoFungal: '',
    noDehydrationIv: '',
    outpatientStatus: '',
    ageUnder60: ''
  },
  note: {
    clinicalNotes: ''
  }
};
const personas = [
  {
    name: 'low-risk-26',
    description: 'MASCC 26 \u2014 low-risk outpatient eligible.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'no-or-mild',
        noHypotension: 'yes',
        noCopd: 'yes',
        solidTumourOrNoFungal: 'yes',
        noDehydrationIv: 'yes',
        outpatientStatus: 'yes',
        ageUnder60: 'yes'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    name: 'high-risk-19',
    description: 'MASCC 19 \u2014 moderate symptoms, inpatient, age >=60 -> inpatient IV.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'moderate',
        noHypotension: 'yes',
        noCopd: 'yes',
        solidTumourOrNoFungal: 'yes',
        noDehydrationIv: 'yes',
        outpatientStatus: 'no',
        ageUnder60: 'no'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    name: 'very-high-risk-0',
    description:
      'MASCC 0 \u2014 moribund, hypotensive, dehydrated inpatient -> critical care outreach.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: 'severe-or-moribund',
        noHypotension: 'no',
        noCopd: 'no',
        solidTumourOrNoFungal: 'no',
        noDehydrationIv: 'no',
        outpatientStatus: 'no',
        ageUnder60: 'no'
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  },
  {
    name: 'incomplete-blank',
    description: 'Blank MASCC \u2014 withheld outpatient clearance.',
    state: {
      context: {
        clinicianName: 'Dr R. Adams',
        clinicianRole: 'doctor',
        assessedAt: '2026-08-22T13:00',
        careSetting: 'acute-oncology'
      },
      identification: {
        patientIdentifier: 'MSC-1501'
      },
      mascc: {
        burdenOfIllness: '',
        noHypotension: '',
        noCopd: '',
        solidTumourOrNoFungal: '',
        noDehydrationIv: '',
        outpatientStatus: '',
        ageUnder60: ''
      },
      note: {
        clinicalNotes: 'Well-appearing outpatient solid-tumour febrile neutropenia.'
      }
    }
  }
];

describe('MASCC Risk Index for Febrile Neutropenia scoring engine', () => {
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
      expect(result.riskBand).toBeDefined();
      expect(Array.isArray(result.firedRules)).toBe(true);
      expect(Array.isArray(result.flaggedIssues)).toBe(true);
    });
  }
});
